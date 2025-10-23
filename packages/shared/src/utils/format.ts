/**
 * Utilitaires de formatage partagés
 */

/**
 * Formate un nom complet à partir du prénom et nom
 */
export function formatFullName(firstname: string, lastname: string): string {
  return `${firstname} ${lastname}`.trim();
}

/**
 * Formate un nom d'initiales
 */
export function formatInitials(firstname: string, lastname: string): string {
  const firstInitial = firstname.charAt(0).toUpperCase();
  const lastInitial = lastname.charAt(0).toUpperCase();
  return `${firstInitial}${lastInitial}`;
}

/**
 * Formate un montant en euros
 */
export function formatCurrency(amount: number, currency: string = 'EUR'): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: currency,
  }).format(amount);
}

/**
 * Formate un nombre avec des séparateurs de milliers
 */
export function formatNumber(number: number): string {
  return new Intl.NumberFormat('fr-FR').format(number);
}

/**
 * Formate un pourcentage
 */
export function formatPercentage(value: number, decimals: number = 1): string {
  return `${value.toFixed(decimals)}%`;
}

/**
 * Formate une durée en heures
 */
export function formatDuration(hours: number): string {
  if (hours < 1) {
    const minutes = Math.round(hours * 60);
    return `${minutes}min`;
  }
  
  const wholeHours = Math.floor(hours);
  const minutes = Math.round((hours - wholeHours) * 60);
  
  if (minutes === 0) {
    return `${wholeHours}h`;
  }
  
  return `${wholeHours}h${minutes.toString().padStart(2, '0')}`;
}

/**
 * Formate un statut avec une couleur
 */
export function formatStatus(status: string): { text: string; color: string } {
  const statusMap: Record<string, { text: string; color: string }> = {
    ACTIVE: { text: 'Actif', color: 'green' },
    INACTIVE: { text: 'Inactif', color: 'gray' },
    PENDING: { text: 'En attente', color: 'yellow' },
    COMPLETED: { text: 'Terminé', color: 'blue' },
    CANCELLED: { text: 'Annulé', color: 'red' },
    TODO: { text: 'À faire', color: 'gray' },
    IN_PROGRESS: { text: 'En cours', color: 'blue' },
    REVIEW: { text: 'En révision', color: 'yellow' },
    TESTING: { text: 'En test', color: 'purple' },
    PLANNING: { text: 'Planification', color: 'gray' },
    ON_HOLD: { text: 'En pause', color: 'orange' },
  };
  
  return statusMap[status] || { text: status, color: 'gray' };
}

/**
 * Formate une priorité avec une couleur
 */
export function formatPriority(priority: string): { text: string; color: string } {
  const priorityMap: Record<string, { text: string; color: string }> = {
    LOW: { text: 'Faible', color: 'green' },
    MEDIUM: { text: 'Moyenne', color: 'yellow' },
    HIGH: { text: 'Élevée', color: 'orange' },
    CRITICAL: { text: 'Critique', color: 'red' },
  };
  
  return priorityMap[priority] || { text: priority, color: 'gray' };
}

/**
 * Formate un type de contrat
 */
export function formatContractType(type: string): string {
  const typeMap: Record<string, string> = {
    CDI: 'CDI',
    CDD: 'CDD',
    'Contrat d\'apprentissage': 'Apprentissage',
    'Contrat pro': 'Contrat pro',
    Stage: 'Stage',
    Freelance: 'Freelance',
  };
  
  return typeMap[type] || type;
}

/**
 * Formate un type de temps de travail
 */
export function formatWorkTimeType(type: string): string {
  const typeMap: Record<string, string> = {
    '35h': '35h/semaine',
    '37.5h': '37.5h/semaine',
    'Forfait jours': 'Forfait jours',
  };
  
  return typeMap[type] || type;
}

/**
 * Formate un type de facturation
 */
export function formatBillingType(type: string): string {
  const typeMap: Record<string, string> = {
    TIME_AND_MATERIALS: 'Temps et matériaux',
    FIXED_PRICE: 'Prix fixe',
  };
  
  return typeMap[type] || type;
}

/**
 * Formate un type de travail
 */
export function formatWorkType(type: string): string {
  const typeMap: Record<string, string> = {
    DEVELOPMENT: 'Développement',
    TESTING: 'Test',
    REVIEW: 'Révision',
    MEETING: 'Réunion',
    DOCUMENTATION: 'Documentation',
    OTHER: 'Autre',
  };
  
  return typeMap[type] || type;
}

/**
 * Formate un nom de fichier pour l'affichage
 */
export function formatFileName(fileName: string, maxLength: number = 30): string {
  if (fileName.length <= maxLength) {
    return fileName;
  }
  
  const extension = fileName.split('.').pop();
  const nameWithoutExt = fileName.substring(0, fileName.lastIndexOf('.'));
  const truncatedName = nameWithoutExt.substring(0, maxLength - extension!.length - 4);
  
  return `${truncatedName}...${extension}`;
}

/**
 * Formate une taille de fichier
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

/**
 * Formate un numéro de téléphone français
 */
export function formatPhoneNumber(phone: string): string {
  // Supprime tous les caractères non numériques
  const cleaned = phone.replace(/\D/g, '');
  
  // Format français: 01 23 45 67 89
  if (cleaned.length === 10) {
    return cleaned.replace(/(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/, '$1 $2 $3 $4 $5');
  }
  
  // Format international: +33 1 23 45 67 89
  if (cleaned.length === 12 && cleaned.startsWith('33')) {
    return `+${cleaned.substring(0, 2)} ${cleaned.substring(2, 3)} ${cleaned.substring(3, 5)} ${cleaned.substring(5, 7)} ${cleaned.substring(7, 9)} ${cleaned.substring(9, 11)}`;
  }
  
  return phone; // Retourne le numéro original si le format n'est pas reconnu
}


