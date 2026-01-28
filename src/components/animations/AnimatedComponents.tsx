import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ReactNode } from 'react';

// 动画变体配置
export const animations = {
  // 淡入淡出
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 }
  },

  // 滑入
  slideInFromBottom: {
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -30 }
  },

  slideInFromTop: {
    initial: { opacity: 0, y: -30 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 30 }
  },

  slideInFromLeft: {
    initial: { opacity: 0, x: -30 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -30 }
  },

  slideInFromRight: {
    initial: { opacity: 0, x: 30 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: 30 }
  },

  // 缩放
  scaleIn: {
    initial: { opacity: 0, scale: 0.9 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.9 }
  },

  // 弹跳
  bounceIn: {
    initial: { opacity: 0, scale: 0.3 },
    animate: { 
      opacity: 1, 
      scale: 1,
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 20
      }
    },
    exit: { opacity: 0, scale: 0.9 }
  },

  // 旋转进入
  rotateIn: {
    initial: { opacity: 0, rotate: -180 },
    animate: { 
      opacity: 1, 
      rotate: 0,
      transition: {
        type: "spring",
        stiffness: 200,
        damping: 15
      }
    },
    exit: { opacity: 0, rotate: 180 }
  },

  // 翻转
  flipIn: {
    initial: { opacity: 0, rotateY: -90 },
    animate: { 
      opacity: 1, 
      rotateY: 0,
      transition: {
        type: "spring",
        stiffness: 200,
        damping: 15
      }
    },
    exit: { opacity: 0, rotateY: 90 }
  }
};

// 过渡配置
export const transitions = {
  smooth: { duration: 0.3, ease: "easeInOut" },
  bouncy: { type: "spring", stiffness: 300, damping: 20 },
  slow: { duration: 0.6, ease: "easeInOut" },
  fast: { duration: 0.15, ease: "easeInOut" }
};

// 动画容器组件
interface AnimatedContainerProps {
  children: ReactNode;
  animation?: keyof typeof animations;
  transition?: any;
  delay?: number;
  className?: string;
}

export const AnimatedContainer: React.FC<AnimatedContainerProps> = ({
  children,
  animation = 'fadeIn',
  transition = transitions.smooth,
  delay = 0,
  className = ''
}) => {
  const animationVariant = animations[animation];
  
  return (
    <motion.div
      className={className}
      initial={animationVariant.initial}
      animate={animationVariant.animate}
      exit={animationVariant.exit}
      transition={{ ...transition, delay }}
    >
      {children}
    </motion.div>
  );
};

// 悬停效果组件
interface HoverScaleProps {
  children: ReactNode;
  scale?: number;
  disabled?: boolean;
  className?: string;
}

export const HoverScale: React.FC<HoverScaleProps> = ({
  children,
  scale = 1.05,
  disabled = false,
  className = ''
}) => {
  if (disabled) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      whileHover={{ scale }}
      whileTap={{ scale: 0.98 }}
      transition={transitions.bouncy}
    >
      {children}
    </motion.div>
  );
};

// 悬停发光效果
interface HoverGlowProps {
  children: ReactNode;
  intensity?: number;
  color?: string;
  disabled?: boolean;
  className?: string;
}

export const HoverGlow: React.FC<HoverGlowProps> = ({
  children,
  intensity = 0.3,
  color = 'rgba(99, 102, 241, 0.3)', // indigo
  disabled = false,
  className = ''
}) => {
  if (disabled) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      whileHover={{
        boxShadow: `0 0 ${intensity * 30}px ${color}`,
        transition: transitions.smooth
      }}
    >
      {children}
    </motion.div>
  );
};

// 列表项动画
interface StaggeredListProps {
  children: ReactNode[];
  staggerDelay?: number;
  animation?: keyof typeof animations;
  className?: string;
}

export const StaggeredList: React.FC<StaggeredListProps> = ({
  children,
  staggerDelay = 0.1,
  animation = 'slideInFromBottom',
  className = ''
}) => {
  const animationVariant = animations[animation];

  return (
    <div className={className}>
      {React.Children.map(children, (child, index) => (
        <motion.div
          key={index}
          initial={animationVariant.initial}
          animate={animationVariant.animate}
          exit={animationVariant.exit}
          transition={{ ...transitions.smooth, delay: index * staggerDelay }}
        >
          {child}
        </motion.div>
      ))}
    </div>
  );
};

// 页面切换动画
interface PageTransitionProps {
  children: ReactNode;
  animation?: keyof typeof animations;
  className?: string;
}

export const PageTransition: React.FC<PageTransitionProps> = ({
  children,
  animation = 'slideInFromRight',
  className = ''
}) => {
  const animationVariant = animations[animation];

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={window.location.pathname}
        className={className}
        initial={animationVariant.initial}
        animate={animationVariant.animate}
        exit={animationVariant.exit}
        transition={transitions.smooth}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};

// 弹窗动画
interface ModalAnimationProps {
  children: ReactNode;
  isOpen: boolean;
  onClose: () => void;
  className?: string;
}

export const ModalAnimation: React.FC<ModalAnimationProps> = ({
  children,
  isOpen,
  onClose,
  className = ''
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* 背景遮罩 */}
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={transitions.smooth}
            onClick={onClose}
          />
          
          {/* 内容 */}
          <motion.div
            className={`fixed inset-0 flex items-center justify-center z-50 p-4 ${className}`}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={transitions.bouncy}
          >
            <div className="max-w-md w-full" onClick={(e) => e.stopPropagation()}>
              {children}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

// 脉冲动画
interface PulseProps {
  children: ReactNode;
  intensity?: number;
  duration?: number;
  disabled?: boolean;
  className?: string;
}

export const Pulse: React.FC<PulseProps> = ({
  children,
  intensity = 0.8,
  duration = 2,
  disabled = false,
  className = ''
}) => {
  if (disabled) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      animate={{
        scale: [1, 1 - intensity * 0.2, 1],
        opacity: [1, 1 - intensity * 0.3, 1]
      }}
      transition={{
        duration,
        repeat: Infinity,
        ease: "easeInOut"
      }}
    >
      {children}
    </motion.div>
  );
};

// 摇晃动画（错误提示）
export const Shake: React.FC<{ children: ReactNode; trigger: boolean; className?: string }> = ({
  children,
  trigger,
  className = ''
}) => {
  return (
    <motion.div
      className={className}
      animate={trigger ? {
        x: [0, -10, 10, -10, 10, 0]
      } : {}}
      transition={{
        duration: 0.5,
        ease: "easeInOut"
      }}
    >
      {children}
    </motion.div>
  );
};

// 打字机效果
interface TypewriterProps {
  text: string;
  speed?: number;
  className?: string;
  onComplete?: () => void;
}

export const Typewriter: React.FC<TypewriterProps> = ({
  text,
  speed = 50,
  className = '',
  onComplete
}) => {
  const [displayedText, setDisplayedText] = React.useState('');

  React.useEffect(() => {
    setDisplayedText('');
    let index = 0;
    
    const interval = setInterval(() => {
      if (index < text.length) {
        setDisplayedText(text.substring(0, index + 1));
        index++;
      } else {
        clearInterval(interval);
        onComplete?.();
      }
    }, speed);

    return () => clearInterval(interval);
  }, [text, speed, onComplete]);

  return (
    <motion.span
      className={className}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={transitions.smooth}
    >
      {displayedText}
      {displayedText.length < text.length && (
        <motion.span
          animate={{ opacity: [1, 0] }}
          transition={{
            duration: 0.5,
            repeat: Infinity
          }}
        >
          |
        </motion.span>
      )}
    </motion.span>
  );
};