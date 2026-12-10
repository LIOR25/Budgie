// Category -> label / icon (sprite symbol) / candy color class (c-<color> in styles.css)
export const CATS = {
  coffee:  { label: 'קפה',     icon: 'coffee',    c: 'orange' },
  snack:   { label: 'חטיף',    icon: 'cookie',    c: 'pink' },
  grocery: { label: 'סופר',    icon: 'cart',      c: 'green' },
  ride:    { label: 'נסיעה',   icon: 'car',       c: 'blue' },
  fun:     { label: 'כיף',     icon: 'gamepad',   c: 'purple' },
  bills:   { label: 'חשבונות', icon: 'receipt',   c: 'teal' },
  health:  { label: 'בריאות',  icon: 'heart',     c: 'red' },
  other:   { label: 'אחר',     icon: 'tag',       c: 'yellow' },
  salary:  { label: 'משכורת',  icon: 'briefcase', c: 'green' },
  gift:    { label: 'מתנה',    icon: 'gift',      c: 'pink' },
  income:  { label: 'הכנסה',   icon: 'wallet',    c: 'teal' },
}
export const EXP_CATS = ['coffee', 'snack', 'grocery', 'ride', 'fun', 'bills', 'health', 'other']
export const INC_CATS = ['salary', 'gift', 'income']
export const CONFETTI = ['#ff5ca8', '#ffa31a', '#ffd93d', '#2fc77a', '#4aa8ff', '#9b6bff']

// status -> [icon, badge text]
export const MSG = {
  empty:   ['sparkles', 'מוכנים להתחיל? הוסיפו הכנסה'],
  fire:    ['flame', 'בוער! מקדימים את הקצב'],
  careful: ['alert', 'שימו לב! מתקרבים לקצב גבוה'],
  danger:  ['alert', 'זהירות! מוציאים מהר מדי'],
  over:    ['skull', 'המשחק נגמר - חרגתם מהתקציב, בואו נתאושש'],
}
