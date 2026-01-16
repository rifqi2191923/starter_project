class TaskController {
  constructor(taskRepository, userRepository) {
    this.taskRepository = taskRepository;
    this.userRepository = userRepository;
    this.currentUser = null;
  }

  setCurrentUser(userId) {
    this.currentUser = userId;
  }

  /* ======================
     RESPONSE HELPER
  ====================== */
  success(data = null, message = '') {
    return {
      success: true,
      data,
      message
    };
  }

  fail(error) {
    return {
      success: false,
      error
    };
  }

  /* ======================
     CREATE TASK
  ====================== */
  createTask(taskData) {
    if (!this.currentUser) {
      return this.fail('User harus login terlebih dahulu');
    }

    if (!taskData.title || taskData.title.trim() === '') {
      return this.fail('Judul task wajib diisi');
    }

    if (taskData.assigneeId) {
      const assignee = this.userRepository.findById(taskData.assigneeId);
      if (!assignee) {
        return this.fail('User yang di-assign tidak ditemukan');
      }
    }

    const task = this.taskRepository.create({
      ...taskData,
      ownerId: this.currentUser,
      status: 'pending',
      priority: taskData.priority || 'medium'
    });

    return this.success(task, 'Task berhasil dibuat');
  }

  /* ======================
     GET TASKS
  ====================== */
  getTasks(filter = {}) {
    const tasks = this.taskRepository.findByOwner(this.currentUser);

    let result = tasks;

    if (filter.status) {
      result = result.filter(t => t.status === filter.status);
    }

    return {
      success: true,
      data: result,
      count: result.length
    };
  }

  getTask(taskId) {
    const task = this.taskRepository.findById(taskId);

    if (!task) {
      return this.fail('Task tidak ditemukan');
    }

    if (task.ownerId !== this.currentUser) {
      return this.fail('Anda tidak memiliki akses ke task ini');
    }

    return this.success(task);
  }

  /* ======================
     UPDATE TASK
  ====================== */
  updateTask(taskId, updates) {
    const task = this.taskRepository.findById(taskId);

    if (!task) {
      return this.fail('Task tidak ditemukan');
    }

    if (task.ownerId !== this.currentUser) {
      return this.fail('Hanya owner yang bisa mengubah task');
    }

    const updatedTask = this.taskRepository.update(taskId, updates);
    return this.success(updatedTask);
  }

  toggleTaskStatus(taskId) {
    const task = this.taskRepository.findById(taskId);

    if (!task) {
      return this.fail('Task tidak ditemukan');
    }

    if (task.ownerId !== this.currentUser) {
      return this.fail('Hanya owner yang bisa mengubah task');
    }

    const newStatus = task.status === 'pending' ? 'completed' : 'pending';
    const updatedTask = this.taskRepository.update(taskId, {
      status: newStatus
    });

    return this.success(updatedTask);
  }

  /* ======================
     DELETE TASK
  ====================== */
  deleteTask(taskId) {
    const task = this.taskRepository.findById(taskId);

    if (!task) {
      return this.fail('Task tidak ditemukan');
    }

    if (task.ownerId !== this.currentUser) {
      return this.fail('Hanya owner yang bisa menghapus task');
    }

    this.taskRepository.delete(taskId);
    return this.success(null, 'Task berhasil dihapus');
  }

  /* ======================
     SEARCH & STATS
  ====================== */
  searchTasks(query) {
    if (!query || query.trim() === '') {
      return this.fail('Query pencarian tidak boleh kosong');
    }

    const tasks = this.taskRepository.findByOwner(this.currentUser);
    const result = tasks.filter(t =>
      t.title.toLowerCase().includes(query.toLowerCase())
    );

    return {
      success: true,
      data: result,
      query
    };
  }

  getTaskStats() {
    const tasks = this.taskRepository.findByOwner(this.currentUser);

    const stats = {
      total: tasks.length,
      byStatus: {},
      byPriority: {}
    };

    tasks.forEach(task => {
      stats.byStatus[task.status] =
        (stats.byStatus[task.status] || 0) + 1;

      stats.byPriority[task.priority] =
        (stats.byPriority[task.priority] || 0) + 1;
    });

    return this.success(stats);
  }
}

module.exports = TaskController;
