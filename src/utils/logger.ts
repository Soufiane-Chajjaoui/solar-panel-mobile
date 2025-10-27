/**
 * Système de logging centralisé pour l'authentification
 */

export enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
}

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  module: string;
  message: string;
  data?: any;
}

class Logger {
  private logs: LogEntry[] = [];
  private maxLogs = 100;
  private isDevelopment = __DEV__;

  /**
   * Logger un message
   */
  private log(level: LogLevel, module: string, message: string, data?: any) {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      module,
      message,
      data,
    };

    this.logs.push(entry);

    // Garder seulement les 100 derniers logs
    if (this.logs.length > this.maxLogs) {
      this.logs.shift();
    }

    // Afficher dans la console en développement
    if (this.isDevelopment) {
      const prefix = `[${module}] ${message}`;
      switch (level) {
        case LogLevel.DEBUG:
          console.debug(prefix, data);
          break;
        case LogLevel.INFO:
          console.log(prefix, data);
          break;
        case LogLevel.WARN:
          console.warn(prefix, data);
          break;
        case LogLevel.ERROR:
          console.error(prefix, data);
          break;
      }
    }
  }

  /**
   * Logger un message de debug
   */
  debug(module: string, message: string, data?: any) {
    this.log(LogLevel.DEBUG, module, message, data);
  }

  /**
   * Logger un message d'info
   */
  info(module: string, message: string, data?: any) {
    this.log(LogLevel.INFO, module, message, data);
  }

  /**
   * Logger un avertissement
   */
  warn(module: string, message: string, data?: any) {
    this.log(LogLevel.WARN, module, message, data);
  }

  /**
   * Logger une erreur
   */
  error(module: string, message: string, data?: any) {
    this.log(LogLevel.ERROR, module, message, data);
  }

  /**
   * Obtenir tous les logs
   */
  getLogs(): LogEntry[] {
    return [...this.logs];
  }

  /**
   * Obtenir les logs filtrés par module
   */
  getLogsByModule(module: string): LogEntry[] {
    return this.logs.filter(log => log.module === module);
  }

  /**
   * Obtenir les logs filtrés par niveau
   */
  getLogsByLevel(level: LogLevel): LogEntry[] {
    return this.logs.filter(log => log.level === level);
  }

  /**
   * Effacer tous les logs
   */
  clearLogs() {
    this.logs = [];
  }

  /**
   * Exporter les logs en JSON
   */
  exportLogs(): string {
    return JSON.stringify(this.logs, null, 2);
  }

  /**
   * Afficher les logs dans la console
   */
  printLogs() {
    console.table(this.logs);
  }

  /**
   * Afficher les statistiques des logs
   */
  printStats() {
    const stats = {
      total: this.logs.length,
      debug: this.logs.filter(l => l.level === LogLevel.DEBUG).length,
      info: this.logs.filter(l => l.level === LogLevel.INFO).length,
      warn: this.logs.filter(l => l.level === LogLevel.WARN).length,
      error: this.logs.filter(l => l.level === LogLevel.ERROR).length,
    };

    console.log('📊 Log Statistics:', stats);
  }
}

// Exporter une instance singleton
export const logger = new Logger();

/**
 * Modules de logging
 */
export const Modules = {
  AUTH: 'AUTH',
  API: 'API',
  CACHE: 'CACHE',
  JWT: 'JWT',
  CONTEXT: 'CONTEXT',
  SERVICE: 'SERVICE',
};

/**
 * Exemples d'utilisation
 */
export function logExamples() {
  // Debug
  logger.debug(Modules.AUTH, 'Vérification de l\'authentification');

  // Info
  logger.info(Modules.API, 'Requête envoyée', {
    method: 'GET',
    url: '/api/data',
  });

  // Warn
  logger.warn(Modules.CACHE, 'Token expire bientôt', {
    timeRemaining: 300,
  });

  // Error
  logger.error(Modules.JWT, 'Erreur lors du décodage du token', {
    error: 'Invalid token format',
  });

  // Afficher les logs
  logger.printLogs();

  // Afficher les statistiques
  logger.printStats();

  // Exporter les logs
  const exported = logger.exportLogs();
  console.log('Logs exportés:', exported);
}

