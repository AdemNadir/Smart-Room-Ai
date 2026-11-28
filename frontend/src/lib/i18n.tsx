import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Locale = "en" | "fr" | "ar";

export type Translations = {
  // Navigation
  nav: {
    findRoom: string;
    myBookings: string;
    scheduling: string;
    administration: string;
    statistics: string;
    aiReports: string;
    users: string;
    rooms: string;
    timetable: string;
    settings: string;
    dashboard: string;
  };
  // Auth
  auth: {
    signIn: string;
    signOut: string;
    email: string;
    password: string;
    showPassword: string;
    hidePassword: string;
    signingIn: string;
    enterCredentials: string;
    invalidCredentials: string;
    demoData: string;
    chooseAccount: string;
  };
  // User menu
  user: {
    professor: string;
    administrator: string;
  };
  // Page headers
  headers: {
    findRoom: { title: string; lead: string };
    myBookings: { title: string; lead: string };
    scheduling: { title: string; lead: string };
    administration: { title: string; lead: string };
    statistics: { title: string; lead: string };
    aiReports: { title: string; lead: string };
    users: { title: string; lead: string };
  };
  // Scheduling page
  scheduling: {
    selectPromo: string;
    promoPlaceholder: string;
    noPromoAssigned: string;
    timetable: string;
    day: string;
    time: string;
    module: string;
    classroom: string;
    promotion: string;
    noSessions: string;
    officialSessionsOnly: string;
    today: string;
    newBooking: string;
    editBooking: string;
    room: string;
    roomRequired: string;
    capacity: string;
    title: string;
    titlePlaceholder: string;
    titleRequired: string;
    description: string;
    descriptionPlaceholder: string;
    date: string;
    startTime: string;
    endTime: string;
    conflict: string;
    confirmDelete: string;
    subtitle: string;
    dayView: string;
    weekView: string;
    weekOf: string;
    bookSlot: string;
    createBooking: string;
    confirmed: string;
    pending: string;
    cancelled: string;
    upcoming: string;
    past: string;
    noBookings: string;
    noBookingsDesc: string;
    cancelBooking: string;
    bookingDetails: string;
    status: string;
    filterByStatus: string;
  };
  // Admin Users
  users: {
    title: string;
    lead: string;
    searchPlaceholder: string;
    columns: {
      name: string;
      email: string;
      role: string;
      status: string;
      actions: string;
    };
    status: {
      active: string;
      inactive: string;
    };
    actions: {
      delete: string;
      activities: string;
      edit: string;
    };
    deleteConfirm: {
      title: string;
      message: string;
      confirm: string;
      cancel: string;
    };
    activities: {
      title: string;
      noActivities: string;
      createdSession: string;
      bookedRoom: string;
      recentAction: string;
      date: string;
    };
    edit: {
      title: string;
      save: string;
      cancel: string;
      name: string;
      email: string;
      role: string;
    };
  };
  // Homepage AI Recommendations
  recommendations: {
    title: string;
    subtitle: string;
    items: {
      findRoom: { title: string; description: string };
      bookSession: { title: string; description: string };
      checkAvailability: { title: string; description: string };
      viewSchedule: { title: string; description: string };
      manageRooms: { title: string; description: string };
      viewAnalytics: { title: string; description: string };
    };
  };
  // Admin Statistics
  statistics: {
    title: string;
    subtitle: string;
    totalBookings: string;
    totalHours: string;
    avgUtilization: string;
    activeRooms: string;
    vsPrevPeriod: string;
    chartLabel: string;
    timeRange: string;
    bookingTrends: string;
    selectMetric: string;
    metricBookings: string;
    metricHours: string;
    metricRooms: string;
    metricProfessors: string;
    chartType: string;
    chartTypeLine: string;
    chartTypeArea: string;
    chartTypeBar: string;
    roomUtilization: string;
    high: string;
    medium: string;
    low: string;
    capacity: string;
    utilization: string;
    aiSubtitle: string;
    refreshInsights: string;
    impactHigh: string;
    impactMedium: string;
    impactLow: string;
    confidence: string;
    totalRooms: string;
    totalProfessors: string;
    avgBookingDuration: string;
    peakUtilization: string;
    weeklyBookings: string;
    cancelRate: string;
    summarySection: string;
    kpiSection: string;
    kpi: {
      totalUsers: string;
      totalProfessors: string;
      totalAdmins: string;
      totalRooms: string;
      totalBookings: string;
      totalSessions: string;
      roomUtilization: string;
      avgSessionDuration: string;
    };
    charts: {
      userActivity: string;
      professorActivity: string;
      roomUsage: string;
      bookingTrends: string;
      scheduleDensity: string;
      conflictRate: string;
    };
    aiInsights: {
      title: string;
      subtitle: string;
      insights: string[];
    };
  };
  // Admin AI Reports
  aiReports: {
    title: string;
    subtitle: string;
    welcomeTitle: string;
    welcomeMessage: string;
    newChat: string;
    newChatWelcome: string;
    untitledChat: string;
    templates: string;
    reportTemplates: string;
    history: string;
    chatHistory: string;
    messages: string;
    aiAssistant: string;
    confidence: string;
    inputPlaceholder: string;
    welcomePlaceholder: string;
    voiceInput: string;
    followUp: string;
    sources: string;
    templateStarted: string;
    generatingReport: string;
    customAnalysis: string;
    customAnalysisDesc: string;
    customPlaceholder: string;
    startAnalysis: string;
    confirmDelete: string;
    noHistory: string;
    conversation: string;
    error: string;
    suggestedPrompts: {
      generateReport: string;
      analyzeProfessors: string;
      analyzeRooms: string;
      summarizeActivity: string;
      findConflicts: string;
      generateRecommendations: string;
    };
    inputHint: string;
    newLine: string;
  };
  // Admin
  admin: {
    title: string;
    lead: string;
    quickStats: string;
    totalBookings: string;
    totalHours: string;
    avgUtilization: string;
    activeRooms: string;
    vsPrevPeriod: string;
    totalUsers: string;
    totalProfessors: string;
    totalAdmins: string;
    totalRoomsAdmin: string;
    nav: {
      statistics: { title: string; desc: string; stats: string };
      aiReports: { title: string; desc: string; stats: string };
      users: { title: string; desc: string; stats: string };
      rooms: { title: string; desc: string };
      timetable: { title: string; desc: string };
      settings: { title: string; desc: string };
    };
    recentAlerts: string;
    noAlerts: string;
    viewAll: string;
    quickAccess: string;
    quickAccessDesc: string;
    alerts: {
      lowUtilization: string;
      lowUtilizationDesc: string;
      conflictDetected: string;
      conflictDetectedDesc: string;
    highDemand: string;
    highDemandDesc: string;
    milestone: string;
    milestoneDesc: string;
    newUsers: string;
    newUsersDesc: string;
    conflicts: string;
    conflictsDesc: string;
  };
  };
  // Common
  common: {
    loading: string;
    error: string;
    retry: string;
    close: string;
    save: string;
    cancel: string;
    delete: string;
    edit: string;
    view: string;
    search: string;
    filter: string;
    clear: string;
    noData: string;
    confirm: string;
    back: string;
    next: string;
    previous: string;
    copy: string;
    export: string;
    refresh: string;
    language: string;
    theme: string;
    lightMode: string;
    darkMode: string;
    english: string;
    french: string;
    arabic: string;
    all: string;
    upcoming: string;
    past: string;
    cancelled: string;
    filterByStatus: string;
    noBookings: string;
    noBookingsDesc: string;
    cancelBooking: string;
    bookingDetails: string;
    status: string;
    createdAt: string;
    send: string;
    inputHint: string;
    newLine: string;
    available: string;
    occupied: string;
    booked: string;
    results: string;
    seats: string;
    bookNow: string;
    viewDetails: string;
    buildings: string;
    equipment: string;
    minCapacity: string;
    roomsFound: string;
    noRooms: string;
    noRoomsDesc: string;
    clearFilters: string;
    searching: string;
    addUser: string;
    roomType: {
      classroom: string;
      lab: string;
      amphitheatre: string;
      office: string;
    };
  };
};

const translations: Record<Locale, Translations> = {
  en: {
    nav: {
      findRoom: "Find a room",
      myBookings: "My bookings",
      scheduling: "Scheduling",
      administration: "Administration",
      statistics: "Statistics",
      aiReports: "AI Reports",
      users: "Users",
      rooms: "Rooms",
      timetable: "Timetable",
      settings: "Settings",
      dashboard: "Dashboard",
    },
    auth: {
      signIn: "Sign in",
      signOut: "Sign out",
      email: "University email",
      password: "Password",
      showPassword: "Show password",
      hidePassword: "Hide password",
      signingIn: "Signing in…",
      enterCredentials: "Enter your email and password.",
      invalidCredentials: "The email or password is not correct.",
      demoData: "Demo data only. Choose an account to fill the form.",
      chooseAccount: "Choose an account",
    },
    user: {
      professor: "Professor",
      administrator: "Administrator",
    },
    headers: {
      findRoom: { title: "Find a room", lead: "Describe what you need, or set the filters yourself." },
      myBookings: { title: "My bookings", lead: "Your upcoming additional sessions." },
      scheduling: { title: "Scheduling", lead: "View your officially programmed teaching schedule." },
      administration: { title: "Administration", lead: "Rooms, timetable, bookings and room-usage insights." },
      statistics: { title: "Statistics", lead: "AI-powered analytics dashboard with key insights." },
      aiReports: { title: "AI Reports", lead: "Conversational AI assistant for platform insights." },
      users: { title: "Users", lead: "Manage platform users and their activity." },
    },
    scheduling: {
      selectPromo: "Select promotion",
      promoPlaceholder: "Choose a promotion…",
      noPromoAssigned: "No promotions assigned to you.",
      timetable: "Official Timetable",
      day: "Day",
      time: "Time",
      module: "Module",
      classroom: "Classroom",
      promotion: "Promotion",
      noSessions: "No official sessions scheduled for this promotion.",
      officialSessionsOnly: "This timetable displays only officially programmed sessions from the university timetable. Additional sessions booked by professors are shown in the Bookings page.",
      today: "Today",
      newBooking: "New booking",
      editBooking: "Edit booking",
      room: "Room",
      roomRequired: "Room is required",
      capacity: "Capacity",
      title: "Title",
      titlePlaceholder: "Booking title",
      titleRequired: "Title is required",
      description: "Description",
      descriptionPlaceholder: "Description (optional)",
      date: "Date",
      startTime: "Start time",
      endTime: "End time",
      conflict: "Conflict detected",
      confirmDelete: "Are you sure you want to delete this booking?",
      subtitle: "Manage your room bookings for additional sessions.",
      dayView: "Day view",
      weekView: "Week view",
      weekOf: "Week of",
      bookSlot: "Book this slot",
      createBooking: "Create booking",
      confirmed: "Confirmed",
      pending: "Pending",
      cancelled: "Cancelled",
      upcoming: "Upcoming",
      past: "Past",
      noBookings: "No bookings found",
      noBookingsDesc: "Your additional sessions will appear here.",
      cancelBooking: "Cancel booking",
      bookingDetails: "Booking details",
      status: "Status",
      filterByStatus: "Filter by status",
    },
    statistics: {
      title: "Statistics",
      subtitle: "AI-powered analytics dashboard with key insights",
      totalBookings: "Total Bookings",
      totalHours: "Total Hours",
      avgUtilization: "Avg Utilization",
      activeRooms: "Active Rooms",
      vsPrevPeriod: "vs previous period",
      chartLabel: "Chart",
      timeRange: "Time range",
      bookingTrends: "Booking Trends",
      selectMetric: "Select metric",
      metricBookings: "Bookings",
      metricHours: "Hours",
      metricRooms: "Rooms",
      metricProfessors: "Professors",
      chartType: "Chart type",
      chartTypeLine: "Line",
      chartTypeArea: "Area",
      chartTypeBar: "Bar",
      roomUtilization: "Room Utilization",
      high: "High",
      medium: "Medium",
      low: "Low",
      capacity: "Capacity",
      utilization: "Utilization",
      aiSubtitle: "Automated observations based on current data",
      refreshInsights: "Refresh insights",
      impactHigh: "High impact",
      impactMedium: "Medium impact",
      impactLow: "Low impact",
      confidence: "confidence",
      totalRooms: "Total Rooms",
      totalProfessors: "Total Professors",
      avgBookingDuration: "Avg Booking Duration",
      peakUtilization: "Peak Utilization",
      weeklyBookings: "Weekly Bookings",
      cancelRate: "Cancel Rate",
      summarySection: "Summary",
      kpiSection: "KPIs",
      kpi: {
        totalUsers: "Total Users",
        totalProfessors: "Professors",
        totalAdmins: "Administrators",
        totalRooms: "Rooms",
        totalBookings: "Total Bookings",
        totalSessions: "Total Sessions",
        roomUtilization: "Room Utilization",
        avgSessionDuration: "Avg Session Duration",
      },
      charts: {
        userActivity: "User Activity",
        professorActivity: "Professor Activity",
        roomUsage: "Room Usage",
        bookingTrends: "Booking Trends",
        scheduleDensity: "Schedule Density",
        conflictRate: "Conflict Rate",
      },
      aiInsights: {
        title: "AI Insights",
        subtitle: "Automated observations based on current data",
        insights: [
          "Room utilization has increased 12% this semester compared to last year.",
          "Peak booking hours are between 10:00-14:00 — consider adding more rooms during this window.",
          "Professor A has the highest booking frequency (23 sessions this month).",
          "3 classrooms show utilization below 20% — candidates for repurposing.",
          "Scheduling conflicts decreased by 8% after the new conflict detection system.",
          "Friday afternoons remain the most underutilized time slot across all buildings.",
        ],
      },
    },
    aiReports: {
      title: "AI Reports",
      subtitle: "Conversational AI assistant for platform insights",
      welcomeTitle: "New Analysis",
      welcomeMessage: "Hello! I'm your AI assistant. I can help you analyze platform data, generate reports, and provide insights. What would you like to know?",
      newChat: "New Chat",
      newChatWelcome: "Start a new conversation or choose a template below.",
      untitledChat: "Untitled Chat",
      templates: "Templates",
      reportTemplates: "Report Templates",
      history: "History",
      chatHistory: "Chat History",
      messages: "messages",
      aiAssistant: "AI Assistant",
      confidence: "confidence",
      inputPlaceholder: "Ask me anything about the platform…",
      welcomePlaceholder: "Start a conversation or pick a template…",
      voiceInput: "Voice input",
      followUp: "Follow up",
      sources: "Sources",
      templateStarted: "Started analysis from template:",
      generatingReport: "Generating report…",
      customAnalysis: "Custom Analysis",
      customAnalysisDesc: "Describe what you'd like me to analyze in your own words.",
      customPlaceholder: "e.g., Compare Lab 1 vs Lab 2 utilization last month…",
      startAnalysis: "Start Analysis",
      confirmDelete: "Are you sure you want to delete this conversation?",
      noHistory: "No chat history yet. Start a new conversation!",
      conversation: "Conversation",
      error: "Sorry, I couldn't process your request. Please try again.",
      suggestedPrompts: {
        generateReport: "Generate platform report",
        analyzeProfessors: "Analyze professor activity",
        analyzeRooms: "Analyze classroom usage",
        summarizeActivity: "Summarize recent activity",
        findConflicts: "Identify scheduling conflicts",
        generateRecommendations: "Generate recommendations",
      },
      inputHint: "Press Enter to send.",
      newLine: "for a new line",
    },
    users: {
      title: "Users",
      lead: "Manage platform users and their activity.",
      searchPlaceholder: "Search users…",
      columns: {
        name: "Name",
        email: "Email",
        role: "Role",
        status: "Status",
        actions: "Actions",
      },
      status: {
        active: "Active",
        inactive: "Inactive",
      },
      actions: {
        delete: "Delete",
        activities: "Activities",
        edit: "Edit",
      },
      deleteConfirm: {
        title: "Delete user",
        message: "Are you sure you want to delete this user? This action cannot be undone.",
        confirm: "Delete",
        cancel: "Cancel",
      },
      activities: {
        title: "User Activity",
        noActivities: "No activity recorded yet.",
        createdSession: "Created additional session",
        bookedRoom: "Booked room",
        recentAction: "Recent action",
        date: "Date",
      },
      edit: {
        title: "Edit User",
        save: "Save",
        cancel: "Cancel",
        name: "Full name",
        email: "Email",
        role: "Role",
      },
    },
    admin: {
      title: "Administration",
      lead: "Rooms, timetable, bookings and usage analytics.",
      quickStats: "Quick Stats",
      totalBookings: "Total Bookings",
      totalHours: "Total Hours",
      avgUtilization: "Avg Utilization",
      activeRooms: "Active Rooms",
      vsPrevPeriod: "vs previous period",
      totalUsers: "Total Users",
      totalProfessors: "Professors",
      totalAdmins: "Admins",
      totalRoomsAdmin: "Total Rooms",
      nav: {
        statistics: { title: "Statistics", desc: "AI-powered analytics dashboard with key insights", stats: "4 KPIs, charts & AI insights" },
        aiReports: { title: "AI Reports", desc: "Conversational AI assistant for platform insights", stats: "Templates, history & custom analysis" },
        users: { title: "Users", desc: "Manage platform users and their activity", stats: "Search, filter, edit & view activity" },
        rooms: { title: "Rooms", desc: "Manage room inventory, equipment & availability" },
        timetable: { title: "Timetable", desc: "Configure official teaching schedules" },
        settings: { title: "Settings", desc: "Platform configuration & preferences" },
      },
      recentAlerts: "Recent Alerts",
      noAlerts: "No recent alerts",
      viewAll: "View all",
      quickAccess: "Quick Access",
      quickAccessDesc: "Jump to the most used admin sections",
      alerts: {
        lowUtilization: "Low room utilization detected in Building C",
        lowUtilizationDesc: "3 rooms in Building C show utilization below 20%",
        conflictDetected: "Scheduling conflict: Room 201 double-booked",
        conflictDetectedDesc: "3 conflicts detected in next week's timetable",
        highDemand: "High demand for large rooms this week",
        highDemandDesc: "High demand for large rooms this week",
        milestone: "Booking Milestone",
        milestoneDesc: "A booking volume milestone was reached in the current dataset.",
        newUsers: "User directory",
        newUsersDesc: "Review professor and administrator accounts in Users.",
        conflicts: "Scheduling conflicts",
        conflictsDesc: "Conflict detection runs when a booking overlaps an existing reservation.",
      },
    },
    recommendations: {
      title: "AI Recommendations",
      subtitle: "Smart suggestions to help you get started",
      items: {
        findRoom: { title: "Find a room", description: "Search for available classrooms by capacity, equipment, or time slot." },
        bookSession: { title: "Book a session", description: "Schedule an additional teaching session in just a few clicks." },
        checkAvailability: { title: "Check availability", description: "See real-time room availability for any date and time." },
        viewSchedule: { title: "View your schedule", description: "Access your official teaching timetable and upcoming bookings." },
        manageRooms: { title: "Manage rooms", description: "Administer room inventory, equipment, and availability rules." },
        viewAnalytics: { title: "View analytics", description: "Explore usage statistics, booking trends, and AI-powered insights." },
      },
    },
    common: {
      loading: "Loading…",
      error: "Error",
      retry: "Retry",
      close: "Close",
      save: "Save",
      cancel: "Cancel",
      delete: "Delete",
      edit: "Edit",
      view: "View",
      search: "Search",
      filter: "Filter",
      clear: "Clear",
      noData: "No data available",
      confirm: "Confirm",
      back: "Back",
      next: "Next",
      previous: "Previous",
      copy: "Copy",
      export: "Export",
      refresh: "Refresh",
      language: "Language",
      theme: "Theme",
      lightMode: "Light mode",
      darkMode: "Dark mode",
      english: "English",
      french: "French",
      arabic: "Arabic",
      all: "All",
      upcoming: "Upcoming",
      past: "Past",
      cancelled: "Cancelled",
      filterByStatus: "Filter by status",
      noBookings: "No bookings found",
      noBookingsDesc: "You don't have any bookings yet.",
      cancelBooking: "Cancel booking",
      bookingDetails: "Booking details",
      status: "Status",
      createdAt: "Created at",
      send: "Send",
      inputHint: "Input hint",
      newLine: "New line",
      available: "Available",
      occupied: "Occupied",
      booked: "Booked",
      results: "results",
      seats: "seats",
      bookNow: "Book now",
      viewDetails: "View details",
      buildings: "All buildings",
      equipment: "Equipment",
      minCapacity: "Min capacity",
      roomsFound: "rooms found",
      noRooms: "No rooms match your criteria",
      noRoomsDesc: "Try adjusting your filters or search terms.",
      clearFilters: "Clear filters",
      searching: "Searching…",
      addUser: "Add user",
      roomType: {
        classroom: "Classroom",
        lab: "Lab",
        amphitheatre: "Amphitheatre",
        office: "Office",
      },
    },
  },
  fr: {
    nav: {
      findRoom: "Trouver une salle",
      myBookings: "Mes réservations",
      scheduling: "Planification",
      administration: "Administration",
      statistics: "Statistiques",
      aiReports: "Rapports IA",
      users: "Utilisateurs",
      dashboard: "Tableau de bord",
      rooms: "Salles",
      timetable: "Emploi du temps",
      settings: "Paramètres",
    },
    auth: {
      signIn: "Se connecter",
      signOut: "Se déconnecter",
      email: "Email universitaire",
      password: "Mot de passe",
      showPassword: "Afficher le mot de passe",
      hidePassword: "Masquer le mot de passe",
      signingIn: "Connexion…",
      enterCredentials: "Entrez votre email et votre mot de passe.",
      invalidCredentials: "L'email ou le mot de passe est incorrect.",
      demoData: "Données de démo uniquement. Choisissez un compte pour préremplir le formulaire.",
      chooseAccount: "Choisir un compte",
    },
    user: {
      professor: "Professeur",
      administrator: "Administrateur",
    },
    headers: {
      findRoom: { title: "Trouver une salle", lead: "Décrivez vos besoins ou définissez les filtres vous-même." },
      myBookings: { title: "Mes réservations", lead: "Vos prochaines sessions supplémentaires." },
      scheduling: { title: "Planification", lead: "Consultez votre emploi du temps d'enseignement officiel." },
      administration: { title: "Administration", lead: "Salles, emploi du temps, réservations et analyses d'utilisation." },
      statistics: { title: "Statistiques", lead: "Tableau de bord analytique alimenté par l'IA avec insights clés." },
      aiReports: { title: "Rapports IA", lead: "Assistant IA conversationnel pour les insights de la plateforme." },
      users: { title: "Utilisateurs", lead: "Gérez les utilisateurs de la plateforme et leur activité." },
    },
    scheduling: {
      selectPromo: "Sélectionner une promotion",
      promoPlaceholder: "Choisir une promotion…",
      noPromoAssigned: "Aucune promotion ne vous est assignée.",
      timetable: "Emploi du temps officiel",
      day: "Jour",
      time: "Heure",
      module: "Module",
      classroom: "Salle",
      promotion: "Promotion",
      noSessions: "Aucune session officielle programmée pour cette promotion.",
      officialSessionsOnly: "Cet emploi du temps n'affiche que les sessions officiellement programmées dans l'emploi du temps universitaire. Les sessions supplémentaires réservées par les professeurs sont visibles dans la page Réservations.",
      today: "Aujourd'hui",
      newBooking: "Nouvelle réservation",
      editBooking: "Modifier la réservation",
      room: "Salle",
      roomRequired: "La salle est requise",
      capacity: "Capacité",
      title: "Titre",
      titlePlaceholder: "Titre de la réservation",
      titleRequired: "Le titre est requis",
      description: "Description",
      descriptionPlaceholder: "Description (optionnel)",
      date: "Date",
      startTime: "Heure de début",
      endTime: "Heure de fin",
      conflict: "Conflit détecté",
      confirmDelete: "Êtes-vous sûr de vouloir supprimer cette réservation ?",
      subtitle: "Gérez vos réservations de salles pour les sessions supplémentaires.",
      dayView: "Vue jour",
      weekView: "Vue semaine",
      weekOf: "Semaine du",
      bookSlot: "Réserver ce créneau",
      createBooking: "Créer la réservation",
      confirmed: "Confirmée",
      pending: "En attente",
      cancelled: "Annulée",
      upcoming: "À venir",
      past: "Passées",
      noBookings: "Aucune réservation",
      noBookingsDesc: "Vos sessions supplémentaires apparaîtront ici.",
      cancelBooking: "Annuler la réservation",
      bookingDetails: "Détails de la réservation",
      status: "Statut",
      filterByStatus: "Filtrer par statut",
    },
    statistics: {
      title: "Statistiques",
      subtitle: "Tableau de bord analytique alimenté par l'IA avec insights clés",
      totalBookings: "Total réservations",
      totalHours: "Total heures",
      avgUtilization: "Utilisation moyenne",
      activeRooms: "Salles actives",
      vsPrevPeriod: "vs période précédente",
      chartLabel: "Graphique",
      timeRange: "Période",
      bookingTrends: "Tendances de réservation",
      selectMetric: "Choisir le métrique",
      metricBookings: "Réservations",
      metricHours: "Heures",
      metricRooms: "Salles",
      metricProfessors: "Professeurs",
      chartType: "Type de graphique",
      chartTypeLine: "Ligne",
      chartTypeArea: "Zone",
      chartTypeBar: "Barres",
      roomUtilization: "Utilisation des salles",
      high: "Élevé",
      medium: "Moyen",
      low: "Faible",
      capacity: "Capacité",
      utilization: "Utilisation",
      aiSubtitle: "Observations automatisées basées sur les données actuelles",
      refreshInsights: "Actualiser les insights",
      impactHigh: "Impact élevé",
      impactMedium: "Impact moyen",
      impactLow: "Impact faible",
      confidence: "confiance",
      totalRooms: "Total salles",
      totalProfessors: "Total professeurs",
      avgBookingDuration: "Durée moyenne de réservation",
      peakUtilization: "Pic d'utilisation",
      weeklyBookings: "Réservations hebdomadaires",
      cancelRate: "Taux d'annulation",
      summarySection: "Résumé",
      kpiSection: "KPIs",
      kpi: {
        totalUsers: "Total utilisateurs",
        totalProfessors: "Professeurs",
        totalAdmins: "Administrateurs",
        totalRooms: "Salles",
        totalBookings: "Total réservations",
        totalSessions: "Total sessions",
        roomUtilization: "Taux d'utilisation des salles",
        avgSessionDuration: "Durée moyenne des sessions",
      },
      charts: {
        userActivity: "Activité utilisateurs",
        professorActivity: "Activité professeurs",
        roomUsage: "Utilisation des salles",
        bookingTrends: "Tendances de réservation",
        scheduleDensity: "Densité de l'emploi du temps",
        conflictRate: "Taux de conflits",
      },
      aiInsights: {
        title: "Insights IA",
        subtitle: "Observations automatisées basées sur les données actuelles",
        insights: [
          "L'utilisation des salles a augmenté de 12 % ce semestre par rapport à l'an dernier.",
          "Les heures de pointe pour les réservations sont entre 10h et 14h — envisagez d'ajouter plus de salles sur ce créneau.",
          "Le Professeur A a la fréquence de réservation la plus élevée (23 sessions ce mois-ci).",
          "3 salles affichent une utilisation inférieure à 20 % — candidates pour une réaffectation.",
          "Les conflits d'emploi du temps ont diminué de 8 % après le nouveau système de détection.",
          "Les après-midis du vendredi restent le créneau le plus sous-utilisé dans tous les bâtiments.",
        ],
      },
    },
    aiReports: {
      title: "Rapports IA",
      subtitle: "Assistant IA conversationnel pour les insights de la plateforme",
      welcomeTitle: "Nouvelle analyse",
      welcomeMessage: "Bonjour ! Je suis votre assistant IA. Je peux vous aider à analyser les données de la plateforme, générer des rapports et fournir des insights. Que souhaitez-vous savoir ?",
      newChat: "Nouvelle discussion",
      newChatWelcome: "Commencez une nouvelle conversation ou choisissez un modèle ci-dessous.",
      untitledChat: "Discussion sans titre",
      templates: "Modèles",
      reportTemplates: "Modèles de rapports",
      history: "Historique",
      chatHistory: "Historique des discussions",
      messages: "messages",
      aiAssistant: "Assistant IA",
      confidence: "confiance",
      inputPlaceholder: "Posez-moi n'importe quelle question sur la plateforme…",
      welcomePlaceholder: "Démarrez une conversation ou choisissez un modèle…",
      voiceInput: "Saisie vocale",
      followUp: "Suivi",
      sources: "Sources",
      templateStarted: "Analyse démarrée depuis le modèle :",
      generatingReport: "Génération du rapport…",
      customAnalysis: "Analyse personnalisée",
      customAnalysisDesc: "Décrivez ce que vous souhaitez analyser dans vos propres mots.",
      customPlaceholder: "ex: Comparez l'utilisation du Lab 1 vs Lab 2 le mois dernier…",
      startAnalysis: "Lancer l'analyse",
      confirmDelete: "Êtes-vous sûr de vouloir supprimer cette conversation ?",
      noHistory: "Aucun historique pour l'instant. Commencez une nouvelle conversation !",
      conversation: "Conversation",
      error: "Désolé, je n'ai pas pu traiter votre demande. Veuillez réessayer.",
      suggestedPrompts: {
        generateReport: "Générer un rapport de plateforme",
        analyzeProfessors: "Analyser l'activité des professeurs",
        analyzeRooms: "Analyser l'utilisation des salles",
        summarizeActivity: "Résumer l'activité récente",
        findConflicts: "Identifier les conflits d'emploi du temps",
        generateRecommendations: "Générer des recommandations",
      },
      inputHint: "Appuyez sur Entrée pour envoyer.",
      newLine: "pour une nouvelle ligne",
    },
    users: {
      title: "Utilisateurs",
      lead: "Gérez les utilisateurs de la plateforme et leur activité.",
      searchPlaceholder: "Rechercher des utilisateurs…",
      columns: {
        name: "Nom",
        email: "Email",
        role: "Rôle",
        status: "Statut",
        actions: "Actions",
      },
      status: {
        active: "Actif",
        inactive: "Inactif",
      },
      actions: {
        delete: "Supprimer",
        activities: "Activités",
        edit: "Modifier",
      },
      deleteConfirm: {
        title: "Supprimer l'utilisateur",
        message: "Êtes-vous sûr de vouloir supprimer cet utilisateur ? Cette action est irréversible.",
        confirm: "Supprimer",
        cancel: "Annuler",
      },
      activities: {
        title: "Activité de l'utilisateur",
        noActivities: "Aucune activité enregistrée pour le moment.",
        createdSession: "A créé une session supplémentaire",
        bookedRoom: "A réservé une salle",
        recentAction: "Action récente",
        date: "Date",
      },
      edit: {
        title: "Modifier l'utilisateur",
        save: "Enregistrer",
        cancel: "Annuler",
        name: "Nom complet",
        email: "Email",
        role: "Rôle",
      },
    },
    admin: {
      title: "Administration",
      lead: "Salles, emploi du temps, réservations et analyses d'utilisation.",
      quickStats: "Stats rapides",
      totalBookings: "Total réservations",
      totalHours: "Total heures",
      avgUtilization: "Utilisation moyenne",
      activeRooms: "Salles actives",
      vsPrevPeriod: "vs période précédente",
      totalUsers: "Total utilisateurs",
      totalProfessors: "Professeurs",
      totalAdmins: "Admins",
      totalRoomsAdmin: "Total salles",
      nav: {
        statistics: { title: "Statistiques", desc: "Tableau de bord analytique alimenté par l'IA avec insights clés", stats: "4 KPIs, graphiques & insights IA" },
        aiReports: { title: "Rapports IA", desc: "Assistant IA conversationnel pour les insights de la plateforme", stats: "Modèles, historique & analyse personnalisée" },
        users: { title: "Utilisateurs", desc: "Gérez les utilisateurs de la plateforme et leur activité", stats: "Recherche, filtres, édition & activité" },
        rooms: { title: "Salles", desc: "Gérez l'inventaire des salles, équipements & disponibilité" },
        timetable: { title: "Emploi du temps", desc: "Configurez les emplois du temps officiels" },
        settings: { title: "Paramètres", desc: "Configuration & préférences de la plateforme" },
      },
      recentAlerts: "Alertes récentes",
      noAlerts: "Aucune alerte récente",
      viewAll: "Voir tout",
      quickAccess: "Accès rapide",
      quickAccessDesc: "Accédez aux sections d'administration les plus utilisées",
      alerts: {
        lowUtilization: "Faible utilisation des salles détectée dans le bâtiment C",
        lowUtilizationDesc: "3 salles dans le bâtiment C montrent une utilisation inférieure à 20%",
        conflictDetected: "Conflit d'emploi du temps: Salle 201 réservée deux fois",
        conflictDetectedDesc: "3 conflits détectés dans l'emploi du temps de la semaine prochaine",
        highDemand: "Forte demande pour les grandes salles cette semaine",
        highDemandDesc: "Forte demande pour les grandes salles cette semaine",
        milestone: "Jalon de réservation atteint",
        milestoneDesc: "Un volume de réservations notable a été atteint dans les données actuelles.",
        newUsers: "Annuaire des utilisateurs",
        newUsersDesc: "Consultez les comptes professeurs et administrateurs.",
        conflicts: "Conflits d'emploi du temps",
        conflictsDesc: "Les conflits sont détectés lorsqu'une réservation chevauche une autre.",
      },
    },
    recommendations: {
      title: "Recommandations IA",
      subtitle: "Suggestions intelligentes pour bien démarrer",
      items: {
        findRoom: { title: "Trouver une salle", description: "Recherchez des salles disponibles par capacité, équipement ou créneau horaire." },
        bookSession: { title: "Réserver une session", description: "Planifiez une session d'enseignement supplémentaire en quelques clics." },
        checkAvailability: { title: "Vérifier la disponibilité", description: "Consultez la disponibilité en temps réel des salles pour n'importe quelle date." },
        viewSchedule: { title: "Voir votre emploi du temps", description: "Accédez à votre emploi du temps officiel et vos réservations à venir." },
        manageRooms: { title: "Gérer les salles", description: "Administrez l'inventaire des salles, les équipements et les règles de disponibilité." },
        viewAnalytics: { title: "Voir les analyses", description: "Explorez les statistiques d'utilisation, tendances de réservation et insights IA." },
      },
    },
    common: {
      loading: "Chargement…",
      error: "Erreur",
      retry: "Réessayer",
      close: "Fermer",
      save: "Enregistrer",
      cancel: "Annuler",
      delete: "Supprimer",
      edit: "Modifier",
      view: "Voir",
      search: "Rechercher",
      filter: "Filtrer",
      clear: "Effacer",
      noData: "Aucune donnée disponible",
      confirm: "Confirmer",
      back: "Retour",
      next: "Suivant",
      previous: "Précédent",
      copy: "Copier",
      export: "Exporter",
      refresh: "Actualiser",
      language: "Langue",
      theme: "Thème",
      lightMode: "Mode clair",
      darkMode: "Mode sombre",
      english: "Anglais",
      french: "Français",
      arabic: "Arabe",
      all: "Tous",
      upcoming: "À venir",
      past: "Passés",
      cancelled: "Annulés",
      filterByStatus: "Filtrer par statut",
      noBookings: "Aucune réservation trouvée",
      noBookingsDesc: "Vous n'avez aucune réservation pour l'instant.",
      cancelBooking: "Annuler la réservation",
      bookingDetails: "Détails de la réservation",
      status: "Statut",
      createdAt: "Créé le",
      send: "Envoyer",
      inputHint: "Indication de saisie",
      newLine: "Nouvelle ligne",
      available: "Disponible",
      occupied: "Occupé",
      booked: "Réservé",
      results: "résultats",
      seats: "places",
      bookNow: "Réserver",
      viewDetails: "Voir les détails",
      buildings: "Tous les bâtiments",
      equipment: "Équipement",
      minCapacity: "Capacité min.",
      roomsFound: "salles trouvées",
      noRooms: "Aucune salle ne correspond",
      noRoomsDesc: "Essayez d'ajuster les filtres ou les termes de recherche.",
      clearFilters: "Effacer les filtres",
      searching: "Recherche…",
      addUser: "Ajouter un utilisateur",
      roomType: {
        classroom: "Salle de classe",
        lab: "Laboratoire",
        amphitheatre: "Amphithéâtre",
        office: "Bureau",
      },
    },
  },
  ar: {
    nav: {
      findRoom: "البحث عن قاعة",
      myBookings: "حجوزاتي",
      scheduling: "الجدولة",
      administration: "الإدارة",
      statistics: "الإحصائيات",
      aiReports: "تقارير الذكاء الاصطناعي",
      users: "المستخدمون",
      dashboard: "لوحة التحكم",
      rooms: "القاعات",
      timetable: "الجدول الزمني",
      settings: "الإعدادات",
    },
    auth: {
      signIn: "تسجيل الدخول",
      signOut: "تسجيل الخروج",
      email: "البريد الجامعي",
      password: "كلمة المرور",
      showPassword: "إظهار كلمة المرور",
      hidePassword: "إخفاء كلمة المرور",
      signingIn: "جاري تسجيل الدخول…",
      enterCredentials: "أدخل بريدك الإلكتروني وكلمة المرور.",
      invalidCredentials: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
      demoData: "بيانات تجريبية فقط. اختر حساباً لملء النموذج.",
      chooseAccount: "اختر حساباً",
    },
    user: {
      professor: "أستاذ",
      administrator: "مدير",
    },
    headers: {
      findRoom: { title: "البحث عن قاعة", lead: "صف ما تحتاجه، أو اضبط المرشحات بنفسك." },
      myBookings: { title: "حجوزاتي", lead: "جلساتك الإضافية القادمة." },
      scheduling: { title: "الجدولة", lead: "عرض جدول التدريس الرسمي المبرمج." },
      administration: { title: "الإدارة", lead: "القاعات، الجدول الزمني، الحجوزات وتحليلات الاستخدام." },
      statistics: { title: "الإحصائيات", lead: "لوحة تحليلات مدعومة بالذكاء الاصطناعي مع رؤى رئيسية." },
      aiReports: { title: "تقارير الذكاء الاصطناعي", lead: "مساعد ذكي تفاعلي لرؤى المنصة." },
      users: { title: "المستخدمون", lead: "إدارة مستخدمي المنصة ونشاطهم." },
    },
    scheduling: {
      selectPromo: "اختر الدفعة",
      promoPlaceholder: "اختر دفعة…",
      noPromoAssigned: "لا توجد دفعات مسندة إليك.",
      timetable: "الجدول الزمني الرسمي",
      day: "اليوم",
      time: "الوقت",
      module: "المادة",
      classroom: "القاعة",
      promotion: "الدفعة",
      noSessions: "لا توجد جلسات رسمية مجدولة لهذه الدفعة.",
      officialSessionsOnly: "يعرض هذا الجدول جلسات مبرمجة رسمياً من جدول الجامعة فقط. الجلسات الإضافية المحجوزة من قبل الأساتذة تظهر في صفحة الحجوزات.",
      today: "اليوم",
      newBooking: "حجز جديد",
      editBooking: "تعديل الحجز",
      room: "القاعة",
      roomRequired: "القاعة مطلوبة",
      capacity: "السعة",
      title: "العنوان",
      titlePlaceholder: "عنوان الحجز",
      titleRequired: "العنوان مطلوب",
      description: "الوصف",
      descriptionPlaceholder: "الوصف (اختياري)",
      date: "التاريخ",
      startTime: "وقت البدء",
      endTime: "وقت الانتهاء",
      conflict: "تعارض مكتشف",
      confirmDelete: "هل أنت متأكد من حذف هذه الحجز؟",
      subtitle: "إدارة حجوزات القاعات للجلسات الإضافية.",
      dayView: "عرض اليوم",
      weekView: "عرض الأسبوع",
      weekOf: "أسبوع",
      bookSlot: "احجز هذا الموعد",
      createBooking: "إنشاء حجز",
      confirmed: "مؤكد",
      pending: "قيد الانتظار",
      cancelled: "ملغى",
      upcoming: "القادمة",
      past: "السابقة",
      noBookings: "لا توجد حجوزات",
      noBookingsDesc: "ستظهر جلساتك الإضافية هنا.",
      cancelBooking: "إلغاء الحجز",
      bookingDetails: "تفاصيل الحجز",
      status: "الحالة",
      filterByStatus: "تصفية حسب الحالة",
    },
    statistics: {
      title: "الإحصائيات",
      subtitle: "لوحة تحليلات مدعومة بالذكاء الاصطناعي مع رؤى رئيسية",
      totalBookings: "إجمالي الحجوزات",
      totalHours: "إجمالي الساعات",
      avgUtilization: "متوسط الاستخدام",
      activeRooms: "قاعات نشطة",
      vsPrevPeriod: "مقابل الفترة السابقة",
      chartLabel: "مخطط",
      timeRange: "النطاق الزمني",
      bookingTrends: "اتجاهات الحجوزات",
      selectMetric: "اختر المقياس",
      metricBookings: "الحجوزات",
      metricHours: "الساعات",
      metricRooms: "القاعات",
      metricProfessors: "الأساتذة",
      chartType: "نوع المخطط",
      chartTypeLine: "خط",
      chartTypeArea: "مساحة",
      chartTypeBar: "أعمدة",
      roomUtilization: "استخدام القاعات",
      high: "عالي",
      medium: "متوسط",
      low: "منخفض",
      capacity: "السعة",
      utilization: "الاستخدام",
      aiSubtitle: "ملاحظات آلية بناءً على البيانات الحالية",
      refreshInsights: "تحديث الرؤى",
      impactHigh: "تأثير عالٍ",
      impactMedium: "تأثير متوسط",
      impactLow: "تأثير منخفض",
      confidence: "الثقة",
      totalRooms: "إجمالي القاعات",
      totalProfessors: "إجمالي الأساتذة",
      avgBookingDuration: "متوسط مدة الحجز",
      peakUtilization: "ذروة الاستخدام",
      weeklyBookings: "الحجوزات الأسبوعية",
      cancelRate: "معدل الإلغاء",
      summarySection: "الملخص",
      kpiSection: "مؤشرات الأداء",
      kpi: {
        totalUsers: "إجمالي المستخدمين",
        totalProfessors: "الأساتذة",
        totalAdmins: "المدراء",
        totalRooms: "القاعات",
        totalBookings: "إجمالي الحجوزات",
        totalSessions: "إجمالي الجلسات",
        roomUtilization: "معدل استخدام القاعات",
        avgSessionDuration: "متوسط مدة الجلسة",
      },
      charts: {
        userActivity: "نشاط المستخدمين",
        professorActivity: "نشاط الأساتذة",
        roomUsage: "استخدام القاعات",
        bookingTrends: "اتجاهات الحجوزات",
        scheduleDensity: "كثافة الجدول",
        conflictRate: "معدل التعارضات",
      },
      aiInsights: {
        title: "رؤى الذكاء الاصطناعي",
        subtitle: "ملاحظات آلية بناءً على البيانات الحالية",
        insights: [
          "ازداد استخدام القاعات بنسبة 12% هذا الفصل مقارنة بالعام الماضي.",
          "أوقات الذروة للحجوزات بين 10:00-14:00 — فكر في إضافة المزيد من القاعات خلال هذه الفترة.",
          "الأستاذ أ لديه أعلى تردد للحجوزات (23 جلسة هذا الشهر).",
          "3 قاعات تظهر استخداماً أقل من 20% — مرشحة لإعادة التوجيه.",
          "انخفضت تعارضات الجدولة بنسبة 8% بعد نظام الكشف الجديد.",
          "فترات ما بعد ظهر الجمعة تبقى الأقل استخداماً عبر جميع المباني.",
        ],
      },
    },
    aiReports: {
      title: "تقارير الذكاء الاصطناعي",
      subtitle: "مساعد ذكي تفاعلي لرؤى المنصة",
      welcomeTitle: "تحليل جديد",
      welcomeMessage: "مرحباً! أنا مساعدك الذكي. يمكنني مساعدتك في تحليل بيانات المنصة، إنشاء التقارير، وتقديم الرؤى. ماذا تود أن تعرف؟",
      newChat: "محادثة جديدة",
      newChatWelcome: "ابدأ محادثة جديدة أو اختر نموذجاً من الأسفل.",
      untitledChat: "محادثة بدون عنوان",
      templates: "النماذج",
      reportTemplates: "نماذج التقارير",
      history: "السجل",
      chatHistory: "سجل المحادثات",
      messages: "رسائل",
      aiAssistant: "المساعد الذكي",
      confidence: "الثقة",
      inputPlaceholder: "اسألني أي شيء عن المنصة…",
      welcomePlaceholder: "ابدأ محادثة أو اختر نموذجاً…",
      voiceInput: "إدخال صوتي",
      followUp: "متابعة",
      sources: "المصادر",
      templateStarted: "بدأ التحليل من النموذج:",
      generatingReport: "جاري إنشاء التقرير…",
      customAnalysis: "تحليل مخصص",
      customAnalysisDesc: "صف ما تريد أن أحلله بأسلوبك الخاص.",
      customPlaceholder: "مثال: قارن استخدام المعمل 1 مقابل المعمل 2 الشهر الماضي…",
      startAnalysis: "بدء التحليل",
      confirmDelete: "هل أنت متأكد من حذف هذه المحادثة؟",
      noHistory: "لا يوجد سجل محادثات بعد. ابدأ محادثة جديدة!",
      conversation: "محادثة",
      error: "عذراً، لم أتمكن من معالجة طلبك. حاول مرة أخرى.",
      suggestedPrompts: {
        generateReport: "إنشاء تقرير المنصة",
        analyzeProfessors: "تحليل نشاط الأساتذة",
        analyzeRooms: "تحليل استخدام القاعات",
        summarizeActivity: "ملخص النشاط الأخير",
        findConflicts: "تحديد تعارضات الجدولة",
        generateRecommendations: "إنشاء توصيات",
      },
      inputHint: "اضغط Enter للإرسال.",
      newLine: "لسطر جديد",
    },
    users: {
      title: "المستخدمون",
      lead: "إدارة مستخدمي المنصة ونشاطهم.",
      searchPlaceholder: "البحث عن مستخدمين…",
      columns: {
        name: "الاسم",
        email: "البريد الإلكتروني",
        role: "الدور",
        status: "الحالة",
        actions: "الإجراءات",
      },
      status: {
        active: "نشط",
        inactive: "غير نشط",
      },
      actions: {
        delete: "حذف",
        activities: "الأنشطة",
        edit: "تعديل",
      },
      deleteConfirm: {
        title: "حذف المستخدم",
        message: "هل أنت متأكد من حذف هذا المستخدم؟ لا يمكن التراجع عن هذا الإجراء.",
        confirm: "حذف",
        cancel: "إلغاء",
      },
      activities: {
        title: "نشاط المستخدم",
        noActivities: "لا يوجد نشاط مسجل بعد.",
        createdSession: "أنشأ جلسة إضافية",
        bookedRoom: "حجز قاعة",
        recentAction: "إجراء حديث",
        date: "التاريخ",
      },
      edit: {
        title: "تعديل المستخدم",
        save: "حفظ",
        cancel: "إلغاء",
        name: "الاسم الكامل",
        email: "البريد الإلكتروني",
        role: "الدور",
      },
    },
    admin: {
      title: "الإدارة",
      lead: "القاعات، الجدول الزمني، الحجوزات وتحليلات الاستخدام.",
      quickStats: "إحصائيات سريعة",
      totalBookings: "إجمالي الحجوزات",
      totalHours: "إجمالي الساعات",
      avgUtilization: "متوسط الاستخدام",
      activeRooms: "قاعات نشطة",
      vsPrevPeriod: "مقابل الفترة السابقة",
      totalUsers: "إجمالي المستخدمين",
      totalProfessors: "الأساتذة",
      totalAdmins: "المدراء",
      totalRoomsAdmin: "إجمالي القاعات",
      nav: {
        statistics: { title: "الإحصائيات", desc: "لوحة تحليلات مدعومة بالذكاء الاصطناعي مع رؤى رئيسية", stats: "4 مؤشرات أداء، مخططات ورؤى ذكية" },
        aiReports: { title: "تقارير الذكاء الاصطناعي", desc: "مساعد ذكي تفاعلي لرؤى المنصة", stats: "نماذج، سجل وتحليل مخصص" },
        users: { title: "المستخدمون", desc: "إدارة مستخدمي المنصة ونشاطهم", stats: "بحث، تصفية، تعديل وعرض النشاط" },
        rooms: { title: "القاعات", desc: "إدارة مخزون القاعات، التجهيزات والتوفر" },
        timetable: { title: "الجدول الزمني", desc: "ضبط جداول التدريس الرسمية" },
        settings: { title: "الإعدادات", desc: "تكوين المنصة وتفضيلاتها" },
      },
      recentAlerts: "تنبيهات حديثة",
      noAlerts: "لا توجد تنبيهات حديثة",
      viewAll: "عرض الكل",
      quickAccess: "وصول سريع",
      quickAccessDesc: "انتقل إلى أقسام الإدارة الأكثر استخداماً",
      alerts: {
        lowUtilization: "استخدام منخفض للقاعات في المبنى C",
        lowUtilizationDesc: "3 قاعات في المبنى C تظهر استخداماً أقل من 20%",
        conflictDetected: "تعارض في الجدول: القاعة 201 محجوزة مرتين",
        conflictDetectedDesc: "3 تعارضات مكتشفة في جدول الأسبوع القادم",
        highDemand: "طلب مرتفع على القاعات الكبيرة هذا الأسبوع",
        highDemandDesc: "طلب مرتفع على القاعات الكبيرة هذا الأسبوع",
        milestone: "معلم حجز",
        milestoneDesc: "تم بلوغ حجم حجوزات ملحوظ في البيانات الحالية.",
        newUsers: "دليل المستخدمين",
        newUsersDesc: "راجع حسابات الأساتذة والمديرين.",
        conflicts: "تعارضات الجدولة",
        conflictsDesc: "يُكتشف التعارض عند تداخل حجز مع حجز قائم.",
      },
    },
    recommendations: {
      title: "توصيات الذكاء الاصطناعي",
      subtitle: "اقتراحات ذكية لمساعدتك على البدء",
      items: {
        findRoom: { title: "البحث عن قاعة", description: "ابحث عن قاعات متاحة حسب السعة، التجهيزات، أو الموعد." },
        bookSession: { title: "حجز جلسة", description: "جدول جلسة تدريس إضافية ببضع نقرات." },
        checkAvailability: { title: "التحقق من التوفر", description: "اطلع على توفر القاعات في الوقت الفعلي لأي تاريخ ووقت." },
        viewSchedule: { title: "عرض جدولك", description: "الوصول إلى جدول التدريس الرسمي والحجوزات القادمة." },
        manageRooms: { title: "إدارة القاعات", description: "إدارة مخزون القاعات، التجهيزات، وقواعد التوفر." },
        viewAnalytics: { title: "عرض التحليلات", description: "استكشف إحصائيات الاستخدام، اتجاهات الحجوزات، والرؤى المدعومة بالذكاء الاصطناعي." },
      },
    },
    common: {
      loading: "جاري التحميل…",
      error: "خطأ",
      retry: "إعادة المحاولة",
      close: "إغلاق",
      save: "حفظ",
      cancel: "إلغاء",
      delete: "حذف",
      edit: "تعديل",
      view: "عرض",
      search: "بحث",
      filter: "تصفية",
      clear: "مسح",
      noData: "لا توجد بيانات متاحة",
      confirm: "تأكيد",
      back: "رجوع",
      next: "التالي",
      previous: "السابق",
      copy: "نسخ",
      export: "تصدير",
      refresh: "تحديث",
      language: "اللغة",
      theme: "السمة",
      lightMode: "الوضع الفاتح",
      darkMode: "الوضع الداكن",
      english: "الإنجليزية",
      french: "الفرنسية",
      arabic: "العربية",
      all: "الكل",
      upcoming: "القادمة",
      past: "السابقة",
      cancelled: "ملغية",
      filterByStatus: "تصفية حسب الحالة",
      noBookings: "لا توجد حجوزات",
      noBookingsDesc: "ليس لديك أي حجوزات بعد.",
      cancelBooking: "إلغاء الحجز",
      bookingDetails: "تفاصيل الحجز",
      status: "الحالة",
      createdAt: "تم الإنشاء في",
      send: "إرسال",
      inputHint: "تلميح الإدخال",
      newLine: "سطر جديد",
      available: "متاحة",
      occupied: "مشغولة",
      booked: "محجوزة",
      results: "نتائج",
      seats: "مقاعد",
      bookNow: "احجز الآن",
      viewDetails: "عرض التفاصيل",
      buildings: "كل المباني",
      equipment: "التجهيزات",
      minCapacity: "الحد الأدنى للسعة",
      roomsFound: "قاعات موجودة",
      noRooms: "لا توجد قاعات مطابقة",
      noRoomsDesc: "جرّب تعديل المرشحات أو كلمات البحث.",
      clearFilters: "مسح المرشحات",
      searching: "جاري البحث…",
      addUser: "إضافة مستخدم",
      roomType: {
        classroom: "القاعة الدراسية",
        lab: "المختبر",
        amphitheatre: "المدرج",
        office: "المكتب",
      },
    },
  },
};

type I18nContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: Translations;
  dir: "ltr" | "rtl";
};

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children, initialLocale = "en" }: { children: ReactNode; initialLocale?: Locale }) {
  const [locale, setLocaleState] = useState<Locale>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("smart-room.locale") as Locale | null;
      if (stored && translations[stored]) return stored;
    }
    return initialLocale;
  });

  const dir: "ltr" | "rtl" = locale === "ar" ? "rtl" : "ltr";

  useEffect(() => {
    localStorage.setItem("smart-room.locale", locale);
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
  }, [locale, dir]);

  const setLocale = (newLocale: Locale) => {
    setLocaleState(newLocale);
  };

  const value = useMemo(() => ({ locale, setLocale, t: translations[locale], dir }), [locale, dir]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}