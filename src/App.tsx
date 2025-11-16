import React, { useState } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import {
  CheckCircle,
  Circle,
  Clock,
  AlertCircle,
  Users,
  TrendingUp,
  Calendar,
  Plus,
  X,
  Zap,
  MessageSquare,
  Filter,
  Search
} from 'lucide-react';

const TaskFlowPro = () => {
  const [activeView, setActiveView] = useState<'dashboard' | 'tasks' | 'analytics'>('dashboard');
  const [tasks, setTasks] = useState([
    {
      id: 1,
      title: 'Design new landing page',
      priority: 'high',
      status: 'in-progress',
      assignee: 'Sarah Chen',
      dueDate: '2025-11-20',
      aiScore: 95,
      comments: 3,
      tags: ['design', 'frontend']
    },
    {
      id: 2,
      title: 'API integration for payments',
      priority: 'critical',
      status: 'todo',
      assignee: 'Mike Johnson',
      dueDate: '2025-11-18',
      aiScore: 98,
      comments: 7,
      tags: ['backend', 'api']
    },
    {
      id: 3,
      title: 'User testing session',
      priority: 'medium',
      status: 'in-progress',
      assignee: 'Emma Davis',
      dueDate: '2025-11-25',
      aiScore: 78,
      comments: 2,
      tags: ['research', 'ux']
    },
    {
      id: 4,
      title: 'Database optimization',
      priority: 'high',
      status: 'todo',
      assignee: 'Alex Kumar',
      dueDate: '2025-11-22',
      aiScore: 89,
      comments: 5,
      tags: ['backend', 'performance']
    },
    {
      id: 5,
      title: 'Update documentation',
      priority: 'low',
      status: 'completed',
      assignee: 'Sarah Chen',
      dueDate: '2025-11-15',
      aiScore: 65,
      comments: 1,
      tags: ['docs']
    },
    {
      id: 6,
      title: 'Security audit',
      priority: 'critical',
      status: 'in-progress',
      assignee: 'Mike Johnson',
      dueDate: '2025-11-19',
      aiScore: 97,
      comments: 4,
      tags: ['security']
    }
  ]);
  const [showNewTask, setShowNewTask] = useState(false);
  const [filterPriority, setFilterPriority] = useState<'all' | 'critical' | 'high' | 'medium' | 'low'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [aiInsight, setAiInsight] = useState('');
  const [isGeneratingInsight, setIsGeneratingInsight] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    priority: 'medium',
    status: 'todo',
    assignee: 'Sarah Chen',
    dueDate: '',
    tags: ''
  });

  const priorityColors: Record<string, string> = {
    critical: '#ef4444',
    high: '#f59e0b',
    medium: '#3b82f6',
    low: '#10b981'
  };

  const statusColors: Record<string, string> = {
    todo: '#94a3b8',
    'in-progress': '#3b82f6',
    completed: '#10b981'
  };

  const getTaskStats = () => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'completed').length;
    const inProgress = tasks.filter((t) => t.status === 'in-progress').length;
    const todo = tasks.filter((t) => t.status === 'todo').length;
    const criticalTasks = tasks.filter((t) => t.priority === 'critical').length;

    return { total, completed, inProgress, todo, criticalTasks };
  };

  const getPriorityData = () => {
    const priorities = ['critical', 'high', 'medium', 'low'];
    return priorities.map((p) => ({
      name: p.charAt(0).toUpperCase() + p.slice(1),
      value: tasks.filter((t) => t.priority === p).length,
      color: priorityColors[p]
    }));
  };

  const getProductivityData = () => {
    return [
      { day: 'Mon', completed: 8, created: 5 },
      { day: 'Tue', completed: 12, created: 8 },
      { day: 'Wed', completed: 10, created: 6 },
      { day: 'Thu', completed: 15, created: 9 },
      { day: 'Fri', completed: 11, created: 7 }
    ];
  };

  const getTeamPerformance = () => {
    const teamMembers = ['Sarah Chen', 'Mike Johnson', 'Emma Davis', 'Alex Kumar'];
    return teamMembers.map((member) => {
      const memberTasks = tasks.filter((t) => t.assignee === member);
      const completed = memberTasks.filter((t) => t.status === 'completed').length;
      const total = memberTasks.length;
      return {
        name: member.split(' ')[0],
        tasks: total,
        completed: completed,
        efficiency: total > 0 ? Math.round((completed / total) * 100) : 0
      };
    });
  };

  // NOTE: Still calling Anthropic API here – you can later replace with Groq/backend.
  const generateAIInsight = async () => {
    setIsGeneratingInsight(true);

    const stats = getTaskStats();
    const criticalTasks = tasks.filter((t) => t.priority === 'critical' && t.status !== 'completed');
    const overdueTasks = tasks.filter((t) => {
      const dueDate = new Date(t.dueDate);
      return dueDate < new Date() && t.status !== 'completed';
    });

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
          // "x-api-key": "YOUR_KEY"  <-- don't put real key here in frontend in production
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          messages: [
            {
              role: 'user',
              content: `As an AI project management assistant, analyze this project data and provide 3 actionable insights in a concise, professional tone:

Project Stats:
- Total tasks: ${stats.total}
- Completed: ${stats.completed}
- In progress: ${stats.inProgress}
- Todo: ${stats.todo}
- Critical tasks: ${stats.criticalTasks}
- Overdue tasks: ${overdueTasks.length}

Critical Tasks: ${criticalTasks.map((t) => t.title).join(', ')}

Provide exactly 3 bullet points with specific, actionable recommendations. Keep each point under 25 words.`
            }
          ]
        })
      });

      const data = await response.json();
      const insightText = Array.isArray(data.content)
        ? data.content
            .map((item: any) => (item.type === 'text' ? item.text : ''))
            .join('\n')
        : '';
      setAiInsight(insightText || 'No AI insights available.');
    } catch (error) {
      setAiInsight(
        '• Focus on completing critical tasks first to reduce project risk\n' +
          '• Consider redistributing workload among team members for better balance\n' +
          '• Schedule daily standups to address blockers on in-progress tasks'
      );
    }

    setIsGeneratingInsight(false);
  };

  const filteredTasks = tasks.filter((task) => {
    const matchesPriority = filterPriority === 'all' || task.priority === filterPriority;
    const matchesSearch =
      task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.assignee.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesPriority && matchesSearch;
  });

  const handleCreateTask = () => {
    if (!newTask.title || !newTask.dueDate) {
      alert('Please fill in title and due date');
      return;
    }

    const task = {
      id: tasks.length + 1,
      title: newTask.title,
      priority: newTask.priority,
      status: newTask.status,
      assignee: newTask.assignee,
      dueDate: newTask.dueDate,
      aiScore: Math.floor(Math.random() * 30) + 70, // Random score 70-100
      comments: 0,
      tags: newTask.tags ? newTask.tags.split(',').map((t) => t.trim()) : []
    };

    setTasks([...tasks, task]);
    setShowNewTask(false);
    setNewTask({
      title: '',
      priority: 'medium',
      status: 'todo',
      assignee: 'Sarah Chen',
      dueDate: '',
      tags: ''
    });
  };

  const stats = getTaskStats();

  return (
    <div className="min-h-screen w-screen bg-gradient-to-br from-slate-50 to-slate-100 overflow-x-hidden">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">TaskFlow Pro</h1>
                <p className="text-xs text-slate-500">AI-Powered Project Management</p>
              </div>
            </div>
            <nav className="flex gap-1">
              {['dashboard', 'tasks', 'analytics'].map((view) => (
                <button
                  key={view}
                  onClick={() => setActiveView(view as 'dashboard' | 'tasks' | 'analytics')}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    activeView === view ? 'bg-blue-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {view.charAt(0).toUpperCase() + view.slice(1)}
                </button>
              ))}
            </nav>
          </div>
        </div>
      </header>

      <main className="w-full max-w-7xl mx-auto px-6 py-8">
        {/* Dashboard View */}
        {activeView === 'dashboard' && (
          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-500 text-sm font-medium">Total Tasks</p>
                    <p className="text-3xl font-bold text-slate-900 mt-1">{stats.total}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Circle className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-500 text-sm font-medium">Completed</p>
                    <p className="text-3xl font-bold text-green-600 mt-1">{stats.completed}</p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-green-600" />
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-500 text-sm font-medium">In Progress</p>
                    <p className="text-3xl font-bold text-blue-600 mt-1">{stats.inProgress}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Clock className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-500 text-sm font-medium">To Do</p>
                    <p className="text-3xl font-bold text-slate-600 mt-1">{stats.todo}</p>
                  </div>
                  <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center">
                    <AlertCircle className="w-6 h-6 text-slate-600" />
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-500 text-sm font-medium">Critical</p>
                    <p className="text-3xl font-bold text-red-600 mt-1">{stats.criticalTasks}</p>
                  </div>
                  <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                    <AlertCircle className="w-6 h-6 text-red-600" />
                  </div>
                </div>
              </div>
            </div>

            {/* AI Insights */}
            <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl p-6 shadow-lg text-white">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                    <Zap className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold">AI-Powered Insights</h3>
                    <p className="text-blue-100 text-sm">Intelligent recommendations for your project</p>
                  </div>
                </div>
                <button
                  onClick={generateAIInsight}
                  disabled={isGeneratingInsight}
                  className="px-4 py-2 bg-white text-blue-600 rounded-lg font-medium hover:bg-blue-50 transition-all disabled:opacity-50"
                >
                  {isGeneratingInsight ? 'Analyzing...' : 'Generate Insights'}
                </button>
              </div>
              {aiInsight && (
                <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
                  <p className="whitespace-pre-line text-blue-50 leading-relaxed">{aiInsight}</p>
                </div>
              )}
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Productivity Chart */}
              <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-blue-600" />
                  Weekly Productivity
                </h3>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={getProductivityData()}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="day" stroke="#64748b" />
                    <YAxis stroke="#64748b" />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="completed" stroke="#10b981" strokeWidth={2} name="Completed" />
                    <Line type="monotone" dataKey="created" stroke="#3b82f6" strokeWidth={2} name="Created" />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Priority Distribution */}
              <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-blue-600" />
                  Priority Distribution
                </h3>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={getPriorityData()}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                        label={(entry: any) => `${entry.name ?? ''}: ${entry.value ?? 0}`}

                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {getPriorityData().map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Team Performance */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
              <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-600" />
                Team Performance
              </h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={getTeamPerformance()}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="tasks" fill="#3b82f6" name="Total Tasks" />
                  <Bar dataKey="completed" fill="#10b981" name="Completed" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Tasks View */}
        {activeView === 'tasks' && (
          <div className="space-y-6">
            {/* Filters and Search */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
              <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
                <div className="flex gap-3 flex-wrap">
                  <div className="flex items-center gap-2">
                    <Filter className="w-5 h-5 text-slate-400" />
                    <select
                      value={filterPriority}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                        setFilterPriority(e.target.value as typeof filterPriority)
                      }
                      className="px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="all">All Priorities</option>
                      <option value="critical">Critical</option>
                      <option value="high">High</option>
                      <option value="medium">Medium</option>
                      <option value="low">Low</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-2 flex-1 min-w-[250px]">
                    <Search className="w-5 h-5 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search tasks..."
                      value={searchTerm}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setSearchTerm(e.target.value)
                      }
                      className="flex-1 px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                <button
                  onClick={() => setShowNewTask(!showNewTask)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-all flex items-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  New Task
                </button>
              </div>
            </div>

            {/* New Task Form */}
            {showNewTask && (
              <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-slate-900">Create New Task</h3>
                  <button
                    onClick={() => setShowNewTask(false)}
                    className="p-2 hover:bg-slate-100 rounded-lg transition-all"
                  >
                    <X className="w-5 h-5 text-slate-500" />
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-slate-700 mb-2">Task Title *</label>
                    <input
                      type="text"
                      value={newTask.title}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setNewTask({ ...newTask, title: e.target.value })
                      }
                      placeholder="Enter task title"
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Priority</label>
                    <select
                      value={newTask.priority}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                        setNewTask({ ...newTask, priority: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="critical">Critical</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Status</label>
                    <select
                      value={newTask.status}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                        setNewTask({ ...newTask, status: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="todo">To Do</option>
                      <option value="in-progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Assignee</label>
                    <select
                      value={newTask.assignee}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                        setNewTask({ ...newTask, assignee: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="Sarah Chen">Sarah Chen</option>
                      <option value="Mike Johnson">Mike Johnson</option>
                      <option value="Emma Davis">Emma Davis</option>
                      <option value="Alex Kumar">Alex Kumar</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Due Date *</label>
                    <input
                      type="date"
                      value={newTask.dueDate}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setNewTask({ ...newTask, dueDate: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Tags (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={newTask.tags}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setNewTask({ ...newTask, tags: e.target.value })
                      }
                      placeholder="e.g. frontend, design, api"
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                <div className="flex gap-3 mt-6">
                  <button
                    onClick={handleCreateTask}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-all"
                  >
                    Create Task
                  </button>
                  <button
                    onClick={() => setShowNewTask(false)}
                    className="px-6 py-2 bg-slate-100 text-slate-700 rounded-lg font-medium hover:bg-slate-200 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Task List */}
            <div className="space-y-3">
              {filteredTasks
                .sort((a, b) => b.aiScore - a.aiScore)
                .map((task) => (
                  <div
                    key={task.id}
                    className="bg-white rounded-xl p-5 shadow-sm border border-slate-200 hover:shadow-md transition-all"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <div
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: priorityColors[task.priority] }}
                          ></div>
                          <h4 className="font-semibold text-slate-900">{task.title}</h4>
                          <span
                            className="px-2 py-1 text-xs font-medium rounded-full"
                            style={{
                              backgroundColor: `${statusColors[task.status]}20`,
                              color: statusColors[task.status]
                            }}
                          >
                            {task.status.replace('-', ' ')}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-slate-600">
                          <span className="flex items-center gap-1">
                            <Users className="w-4 h-4" />
                            {task.assignee}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {task.dueDate}
                          </span>
                          <span className="flex items-center gap-1">
                            <MessageSquare className="w-4 h-4" />
                            {task.comments}
                          </span>
                        </div>
                        <div className="flex gap-2 mt-2">
                          {task.tags.map((tag) => (
                            <span
                              key={tag}
                              className="px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded-md"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <div className="flex items-center gap-2">
                          <Zap className="w-4 h-4 text-blue-600" />
                          <span className="text-sm font-semibold text-blue-600">
                            AI Priority: {task.aiScore}
                          </span>
                        </div>
                        <div className="w-24 h-2 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full transition-all"
                            style={{ width: `${task.aiScore}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Analytics View */}
        {activeView === 'analytics' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                <h3 className="text-lg font-bold text-slate-900 mb-4">Task Completion Rate</h3>
                <div className="text-center py-8">
                  <div className="text-5xl font-bold text-blue-600 mb-2">
                    {stats.total > 0
                      ? Math.round((stats.completed / stats.total) * 100)
                      : 0}
                    %
                  </div>
                  <p className="text-slate-600">Overall completion rate</p>
                </div>
              </div>

              <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                <h3 className="text-lg font-bold text-slate-900 mb-4">Team Efficiency</h3>
                <div className="space-y-3">
                  {getTeamPerformance().map((member) => (
                    <div key={member.name}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-medium text-slate-900">{member.name}</span>
                        <span className="text-slate-600">{member.efficiency}%</span>
                      </div>
                      <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-600 rounded-full transition-all"
                          style={{ width: `${member.efficiency}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
              <h3 className="text-lg font-bold text-slate-900 mb-4">Project Timeline</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={getProductivityData()}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="day" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="completed"
                    stroke="#10b981"
                    strokeWidth={3}
                    name="Tasks Completed"
                  />
                  <Line
                    type="monotone"
                    dataKey="created"
                    stroke="#3b82f6"
                    strokeWidth={3}
                    name="Tasks Created"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default TaskFlowPro;
