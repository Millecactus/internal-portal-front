import { format, parseISO, isValid, differenceInDays, addDays, subDays } from 'date-fns';
import { fr } from 'date-fns/locale';

/**
 * Formate une date selon le format français
 */
export function formatDate(date: string | Date, formatStr: string = 'dd/MM/yyyy'): string {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    if (!isValid(dateObj)) {
      return '';
    }
    return format(dateObj, formatStr, { locale: fr });
  } catch (error) {
    console.error('Erreur lors du formatage de la date:', error);
    return '';
  }
}

/**
 * Formate une date avec l'heure
 */
export function formatDateTime(date: string | Date): string {
  return formatDate(date, 'dd/MM/yyyy HH:mm');
}

/**
 * Formate une date relative (il y a X jours)
 */
export function formatRelativeDate(date: string | Date): string {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    if (!isValid(dateObj)) {
      return '';
    }
    
    const now = new Date();
    const diffDays = differenceInDays(now, dateObj);
    
    if (diffDays === 0) {
      return "Aujourd'hui";
    } else if (diffDays === 1) {
      return "Hier";
    } else if (diffDays > 1 && diffDays <= 7) {
      return `Il y a ${diffDays} jours`;
    } else {
      return formatDate(dateObj);
    }
  } catch (error) {
    console.error('Erreur lors du formatage de la date relative:', error);
    return '';
  }
}

/**
 * Vérifie si une date est dans le passé
 */
export function isPastDate(date: string | Date): boolean {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    if (!isValid(dateObj)) {
      return false;
    }
    return dateObj < new Date();
  } catch (error) {
    console.error('Erreur lors de la vérification de la date:', error);
    return false;
  }
}

/**
 * Vérifie si une date est dans le futur
 */
export function isFutureDate(date: string | Date): boolean {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    if (!isValid(dateObj)) {
      return false;
    }
    return dateObj > new Date();
  } catch (error) {
    console.error('Erreur lors de la vérification de la date:', error);
    return false;
  }
}

/**
 * Calcule le nombre de jours entre deux dates
 */
export function getDaysDifference(startDate: string | Date, endDate: string | Date): number {
  try {
    const start = typeof startDate === 'string' ? parseISO(startDate) : startDate;
    const end = typeof endDate === 'string' ? parseISO(endDate) : endDate;
    
    if (!isValid(start) || !isValid(end)) {
      return 0;
    }
    
    return differenceInDays(end, start);
  } catch (error) {
    console.error('Erreur lors du calcul de la différence de jours:', error);
    return 0;
  }
}

/**
 * Ajoute des jours à une date
 */
export function addDaysToDate(date: string | Date, days: number): Date {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    if (!isValid(dateObj)) {
      return new Date();
    }
    return addDays(dateObj, days);
  } catch (error) {
    console.error('Erreur lors de l\'ajout de jours:', error);
    return new Date();
  }
}

/**
 * Retire des jours à une date
 */
export function subtractDaysFromDate(date: string | Date, days: number): Date {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    if (!isValid(dateObj)) {
      return new Date();
    }
    return subDays(dateObj, days);
  } catch (error) {
    console.error('Erreur lors de la soustraction de jours:', error);
    return new Date();
  }
}

/**
 * Génère un range de dates
 */
export function generateDateRange(startDate: string | Date, endDate: string | Date): Date[] {
  try {
    const start = typeof startDate === 'string' ? parseISO(startDate) : startDate;
    const end = typeof endDate === 'string' ? parseISO(endDate) : endDate;
    
    if (!isValid(start) || !isValid(end)) {
      return [];
    }
    
    const dates: Date[] = [];
    let currentDate = start;
    
    while (currentDate <= end) {
      dates.push(new Date(currentDate));
      currentDate = addDays(currentDate, 1);
    }
    
    return dates;
  } catch (error) {
    console.error('Erreur lors de la génération du range de dates:', error);
    return [];
  }
}


