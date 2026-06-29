export const ar = {
  appName: "تاسك فلو",
  appSubtitle: "مركز أتمتة المهام",

  nav: {
    dashboard: "لوحة التحكم",
    tasks: "المهام",
    schedules: "الجداول",
    automation: "الأتمتة",
    signOut: "تسجيل الخروج",
  },

  login: {
    title: "تاسك فلو",
    subtitle: "لوحة أتمتة المهام للمؤسسات",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    submit: "تسجيل الدخول",
    submitting: "جارٍ تسجيل الدخول...",
    demo: "تجريبي: admin@taskflow.local / password",
    failed: "فشل تسجيل الدخول",
  },

  dashboard: {
    title: "لوحة العمليات",
    subtitle: "رؤية فورية لتنفيذ المهام الآلية وصحة الجدولة.",
    totalTasks: "إجمالي المهام",
    pending: "قيد الانتظار",
    activeSchedules: "الجداول النشطة",
    automatedWorkflows: "سير عمل آلي",
    successRateToday: "نسبة النجاح اليوم",
    executions: "تنفيذ",
    avgDuration: "متوسط المدة",
    perExecution: "لكل تنفيذ",
    tasksByStatus: "المهام حسب الحالة",
    noTasks: "لا توجد مهام بعد.",
    recentExecutions: "التنفيذات الأخيرة",
    task: "المهمة",
    status: "الحالة",
    duration: "المدة",
    completed: "اكتمل",
    noExecutions: "لا توجد تنفيذات مسجّلة. نفّذ مهمة لعرض النشاط هنا.",
  },

  tasks: {
    title: "إدارة المهام",
    subtitle: "إنشاء المهام وتحديد أولوياتها وتنفيذها.",
    newTask: "مهمة جديدة",
    titleLabel: "العنوان",
    priorityLabel: "الأولوية",
    descriptionLabel: "الوصف",
    create: "إنشاء المهمة",
    cancel: "إلغاء",
    due: "الاستحقاق",
    runs: "التنفيذات",
    actions: "الإجراءات",
    executeNow: "تنفيذ الآن",
    delete: "حذف",
    noTasks: "لا توجد مهام.",
    loading: "جارٍ تحميل المهام...",
  },

  schedules: {
    title: "إدارة الجداول",
    subtitle: "مراقبة الجداول الآلية ومواعيد التنفيذ القادمة.",
    active: "نشط",
    inactive: "غير نشط",
    frequency: "التكرار",
    nextRun: "التنفيذ القادم",
    lastRun: "آخر تنفيذ",
    timezone: "المنطقة الزمنية",
    noSchedules: "لا توجد جداول مُعدّة بعد.",
  },

  automation: {
    title: "قواعد الأتمتة",
    subtitle: "قواعد تعمل عند تغيّر حالة المهام وتُطلق إجراءات تلقائية.",
    ruleTitle: "تصعيد المهام الحرجة الفاشلة",
    ruleDesc:
      "عند فشل مهمة ذات أولوية حرجة، يتم إشعار فريق المناوبة وإعادة الحالة إلى قيد الانتظار لإعادة المحاولة.",
    trigger: "المُشغّل: حدث",
    active: "نشط",
    priority: "الأولوية: 1",
    apiHint: "يمكن إنشاء قواعد إضافية عبر الواجهة البرمجية:",
  },

  status: {
    draft: "مسودة",
    pending: "قيد الانتظار",
    in_progress: "قيد التنفيذ",
    completed: "مكتمل",
    failed: "فاشل",
    cancelled: "ملغى",
    queued: "في الطابور",
    running: "جارٍ التنفيذ",
  },

  priority: {
    low: "منخفضة",
    medium: "متوسطة",
    high: "عالية",
    critical: "حرجة",
  },

  frequency: {
    once: "مرة واحدة",
    hourly: "كل ساعة",
    daily: "يومي",
    weekly: "أسبوعي",
    monthly: "شهري",
    cron: "مخصص (كرون)",
  },
} as const;

export function translateStatus(status: string): string {
  return ar.status[status as keyof typeof ar.status] ?? status;
}

export function translatePriority(priority: string): string {
  return ar.priority[priority as keyof typeof ar.priority] ?? priority;
}

export function translateFrequency(frequency: string): string {
  return ar.frequency[frequency as keyof typeof ar.frequency] ?? frequency;
}
