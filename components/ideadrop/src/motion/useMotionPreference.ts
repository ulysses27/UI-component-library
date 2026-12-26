// 项目动效独立于系统偏好；只有用户在应用内主动减少动态时才降级。
export function useMotionPreference(applicationReduced=false){
 return applicationReduced;
}
