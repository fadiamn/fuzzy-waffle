const os = require('os');

class HealthController {
  static formatUptime(uptimeInSeconds) {
    // Calculate all time units
    const days = Math.floor(uptimeInSeconds / 86400);
    const remainingAfterDays = uptimeInSeconds % 86400;
    const hours = Math.floor(remainingAfterDays / 3600);
    const remainingAfterHours = remainingAfterDays % 3600;
    const minutes = Math.floor(remainingAfterHours / 60);
    const seconds = Math.floor(remainingAfterHours % 60);

    // Build output string progressively
    const parts = [];

    if (days > 0) {
      parts.push(`${days} day${days !== 1 ? 's' : ''}`);
    }
    if (hours > 0 || days > 0) {
      // Show hours if days exist (even 0h)
      parts.push(`${hours} hour${hours !== 1 ? 's' : ''}`);
    }
    if (minutes > 0 || hours > 0 || days > 0) {
      parts.push(`${minutes} minute${minutes !== 1 ? 's' : ''}`);
    }
    parts.push(`${seconds} second${seconds !== 1 ? 's' : ''}`);

    return parts.join(' ');
  }

  // Helper function to format memory usage (in bytes) to MB/GB
  static formatMemory(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    const kb = bytes / 1024;
    if (kb < 1024) return `${kb.toFixed(2)} KB`;
    const mb = kb / 1024;
    if (mb < 1024) return `${mb.toFixed(2)} MB`;
    const gb = mb / 1024;
    return `${gb.toFixed(2)} GB`;
  }

  // Register new user
  static async healthCheck(req, res) {
    try {
      const health = {
        status: 'UP',
        timestamp: new Date().toISOString(),
        uptime: HealthController.formatUptime(process.uptime()), // Human-readable uptime
        memory: {
          rss: HealthController.formatMemory(process.memoryUsage().rss), // Resident Set Size (Total memory used)
          heapTotal: HealthController.formatMemory(
            process.memoryUsage().heapTotal
          ), // Total allocated heap
          heapUsed: HealthController.formatMemory(
            process.memoryUsage().heapUsed
          ), // Memory used by heap
          external: HealthController.formatMemory(
            process.memoryUsage().external
          ), // Memory used by C++ objects
          arrayBuffers: HealthController.formatMemory(
            process.memoryUsage().arrayBuffers
          ), // Memory used by ArrayBuffers
        },
        nodeVersion: process.version, // Node.js version
        os: {
          platform: os.platform(),
          arch: os.arch(),
          cpus: os.cpus().length,
        },
        platform: {
          name: process.env.KOYEB_APP_NAME,
          public: process.env.KOYEB_PUBLIC_DOMAIN,
          privileged_mode: process.env.KOYEB_PRIVILEGED,
          git_repo: process.env.KOYEB_GIT_REPOSITORY,
          git_branch: process.env.KOYEB_GIT_BRANCH,
          git_commit_sha: process.env.KOYEB_GIT_SHA,
          git_commiter: process.env.KOYEB_GIT_COMMIT_AUTHOR,
          git_commit: process.env.KOYEB_GIT_COMMIT_MESSAGE,
        },
      };
      res.status(200).json(health);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
}

module.exports = HealthController;
