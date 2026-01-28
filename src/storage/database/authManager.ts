import { eq, and } from "drizzle-orm";
import { getDatabase } from "../connection";
import { users, sessions, insertUserSchema, insertSessionSchema } from "../shared/schema";
import { hashPassword, verifyPassword, generateToken } from "../utils/auth";

export class AuthManager {
  private db;

  constructor() {
    this.db = getDatabase();
  }

  /**
   * 用户注册
   */
  async register(userData: {
    username: string;
    email: string;
    password: string;
    role?: 'admin' | 'user';
  }) {
    try {
      // 验证输入数据
      const validatedData = insertUserSchema.parse({
        ...userData,
        passwordHash: await hashPassword(userData.password),
        role: userData.role || 'user',
      });

      // 检查用户名是否已存在
      const existingUser = await this.db
        .select()
        .from(users)
        .where(eq(users.username, validatedData.username))
        .limit(1);

      if (existingUser.length > 0) {
        throw new Error('用户名已存在');
      }

      // 检查邮箱是否已存在
      const existingEmail = await this.db
        .select()
        .from(users)
        .where(eq(users.email, validatedData.email))
        .limit(1);

      if (existingEmail.length > 0) {
        throw new Error('邮箱已存在');
      }

      // 创建用户
      const result = await this.db
        .insert(users)
        .values(validatedData)
        .returning();

      const user = result[0];
      
      // 不返回密码哈希
      const { passwordHash, ...userWithoutPassword } = user;
      
      return {
        success: true,
        user: userWithoutPassword,
      };
    } catch (error) {
      console.error('用户注册失败:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : '注册失败',
      };
    }
  }

  /**
   * 用户登录
   */
  async login(credentials: {
    username: string;
    password: string;
    ipAddress?: string;
    userAgent?: string;
  }) {
    try {
      // 查找用户
      const userResult = await this.db
        .select()
        .from(users)
        .where(eq(users.username, credentials.username))
        .limit(1);

      if (userResult.length === 0) {
        throw new Error('用户名或密码错误');
      }

      const user = userResult[0];

      // 检查用户是否激活
      if (!user.isActive) {
        throw new Error('账户已被禁用');
      }

      // 验证密码
      const isValidPassword = await verifyPassword(
        credentials.password,
        user.passwordHash
      );

      if (!isValidPassword) {
        throw new Error('用户名或密码错误');
      }

      // 生成会话令牌
      const token = generateToken();
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7); // 7天过期

      // 创建会话
      const sessionData = insertSessionSchema.parse({
        userId: user.id,
        token,
        expiresAt,
        ipAddress: credentials.ipAddress,
        userAgent: credentials.userAgent,
      });

      const sessionResult = await this.db
        .insert(sessions)
        .values(sessionData)
        .returning();

      // 更新用户最后登录时间
      await this.db
        .update(users)
        .set({ lastLogin: new Date() })
        .where(eq(users.id, user.id));

      // 不返回敏感信息
      const { passwordHash, ...userWithoutPassword } = user;
      const session = sessionResult[0];

      return {
        success: true,
        user: userWithoutPassword,
        token: session.token,
        expiresAt: session.expiresAt,
      };
    } catch (error) {
      console.error('用户登录失败:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : '登录失败',
      };
    }
  }

  /**
   * 验证令牌
   */
  async verifyToken(token: string) {
    try {
      const sessionResult = await this.db
        .select({
          session: sessions,
          user: {
            id: users.id,
            username: users.username,
            email: users.email,
            role: users.role,
            isActive: users.isActive,
            lastLogin: users.lastLogin,
            createdAt: users.createdAt,
          },
        })
        .from(sessions)
        .innerJoin(users, eq(sessions.userId, users.id))
        .where(
          and(
            eq(sessions.token, token),
            eq(sessions.isActive, true),
            eq(users.isActive, true)
          )
        )
        .limit(1);

      if (sessionResult.length === 0) {
        throw new Error('无效的令牌');
      }

      const { session, user } = sessionResult[0];

      // 检查令牌是否过期
      if (new Date() > session.expiresAt) {
        // 标记会话为无效
        await this.db
          .update(sessions)
          .set({ isActive: false })
          .where(eq(sessions.id, session.id));
        
        throw new Error('令牌已过期');
      }

      return {
        success: true,
        user,
      };
    } catch (error) {
      console.error('令牌验证失败:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : '令牌验证失败',
      };
    }
  }

  /**
   * 用户登出
   */
  async logout(token: string) {
    try {
      await this.db
        .update(sessions)
        .set({ isActive: false })
        .where(eq(sessions.token, token));

      return {
        success: true,
      };
    } catch (error) {
      console.error('用户登出失败:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : '登出失败',
      };
    }
  }

  /**
   * 获取用户信息
   */
  async getUserById(userId: string) {
    try {
      const result = await this.db
        .select({
          id: users.id,
          username: users.username,
          email: users.email,
          role: users.role,
          isActive: users.isActive,
          lastLogin: users.lastLogin,
          createdAt: users.createdAt,
        })
        .from(users)
        .where(eq(users.id, userId))
        .limit(1);

      if (result.length === 0) {
        throw new Error('用户不存在');
      }

      return {
        success: true,
        user: result[0],
      };
    } catch (error) {
      console.error('获取用户信息失败:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : '获取用户信息失败',
      };
    }
  }

  /**
   * 修改密码
   */
  async changePassword(userId: string, oldPassword: string, newPassword: string) {
    try {
      // 获取用户当前密码哈希
      const userResult = await this.db
        .select()
        .from(users)
        .where(eq(users.id, userId))
        .limit(1);

      if (userResult.length === 0) {
        throw new Error('用户不存在');
      }

      const user = userResult[0];

      // 验证旧密码
      const isValidOldPassword = await verifyPassword(
        oldPassword,
        user.passwordHash
      );

      if (!isValidOldPassword) {
        throw new Error('原密码错误');
      }

      // 生成新密码哈希
      const newPasswordHash = await hashPassword(newPassword);

      // 更新密码
      await this.db
        .update(users)
        .set({ 
          passwordHash: newPasswordHash,
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId));

      // 使该用户的所有会话失效
      await this.db
        .update(sessions)
        .set({ isActive: false })
        .where(eq(sessions.userId, userId));

      return {
        success: true,
      };
    } catch (error) {
      console.error('修改密码失败:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : '修改密码失败',
      };
    }
  }
}