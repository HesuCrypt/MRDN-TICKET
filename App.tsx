import React, { useEffect, useState, useMemo, useRef } from 'react';
import { Priority, Task, TaskStatus, Comment } from './types';
import { taskService, supabase } from './lib/supabase';
import { InvoiceGenerator } from './InvoiceGenerator';
import {
  Plus,
  Trash2,
  ArrowRight,
  ArrowLeft,
  X,
  Filter,
  CheckSquare,
  AlertCircle,
  Loader2,
  Search,
  Check,
  ArrowUpDown,
  FileText,
  Maximize2,
  MessageSquare,
  Send
} from 'lucide-react';

// --- Utility Components ---

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'black' | 'outline';
}

const Badge: React.FC<BadgeProps> = ({ children, variant = 'default' }) => {
  const styles = {
    default: 'bg-neutral-100 text-neutral-600 border border-neutral-200',
    black: 'bg-black text-white border border-black',
    outline: 'bg-white text-black border border-black border-dashed'
  };

  return (
    <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-1 ${styles[variant]} select-none`}>
      {children}
    </span>
  );
};

// --- Task Card Component ---

interface TaskCardProps {
  task: Task;
  onMove: (task: Task, direction: 'next' | 'prev') => void;
  onDelete: (id: string) => void;
  onUpdate: (id: string, updates: Partial<Task>) => void;
  onView: (task: Task) => void;
}

const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onMove,
  onDelete,
  onUpdate,
  onView
}) => {
  const isPriority = task.priority === Priority.PRIORITY;
  const isV2 = task.priority === Priority.FOR_V2;

  // Editing State
  const [editingField, setEditingField] = useState<'title' | 'description' | null>(null);
  const [editValue, setEditValue] = useState('');

  // Visual variant based on priority
  const cardBg = isPriority ? 'bg-neutral-50' : 'bg-white';
  const borderStyle = isV2 ? 'border-dashed' : 'border-solid';

  const startEditing = (field: 'title' | 'description') => {
    setEditingField(field);
    setEditValue(field === 'title' ? task.title : (task.description || ''));
  };

  const cancelEditing = () => {
    setEditingField(null);
    setEditValue('');
  };

  const saveEditing = () => {
    if (editingField === 'title' && !editValue.trim()) return;

    onUpdate(task.id, { [editingField!]: editValue });
    setEditingField(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') cancelEditing();
    if (e.key === 'Enter' && !e.shiftKey && editingField === 'title') {
      e.preventDefault();
      saveEditing();
    }
  };

  return (
    <div className={`
      group relative flex flex-col p-4 border-2 border-black ${cardBg} ${borderStyle}
      transition-all duration-200 ease-out mb-4
      ${editingField ? 'shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]' : 'hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1'}
    `}>
      <div className="flex justify-between items-start mb-3">
        <div className="flex flex-wrap gap-2">
          {isPriority ? <Badge variant="black">PRIORITY</Badge> : null}
          {isV2 ? <Badge variant="outline">V2</Badge> : null}
          {!isPriority && !isV2 && <Badge>{task.priority}</Badge>}
        </div>
        <div className="flex gap-1">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onView(task);
            }}
            className="p-1 text-neutral-300 hover:text-black transition-colors rounded"
            aria-label="View task details"
            title="View Details"
          >
            <Maximize2 size={16} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(task.id);
            }}
            className="p-1 text-neutral-300 hover:text-red-600 hover:bg-red-50 transition-colors rounded"
            aria-label="Delete task"
            title="Delete Ticket"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      {/* Title Section */}
      {editingField === 'title' ? (
        <div className="mb-2">
          <input
            autoFocus
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onKeyDown={handleKeyDown}
            className="w-full font-bold text-lg p-2 border-2 border-black focus:outline-none bg-white mb-2"
            placeholder="Task Title"
          />
          <div className="flex gap-2">
            <button
              onClick={saveEditing}
              className="bg-black text-white px-3 py-1 text-xs font-bold hover:opacity-80"
            >
              SAVE
            </button>
            <button
              onClick={cancelEditing}
              className="bg-white text-black border border-black px-3 py-1 text-xs font-bold hover:bg-neutral-100"
            >
              CANCEL
            </button>
          </div>
        </div>
      ) : (
        <h3
          onDoubleClick={() => startEditing('title')}
          className="font-bold text-lg leading-tight mb-2 text-black break-words cursor-pointer hover:bg-black/5 rounded px-1 -mx-1 transition-colors select-none"
          title="Double-click to edit"
        >
          {task.title}
        </h3>
      )}

      {/* Description Section */}
      {editingField === 'description' ? (
        <div className="mb-4">
          <textarea
            autoFocus
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={3}
            className="w-full text-sm p-2 border-2 border-black focus:outline-none bg-white resize-y mb-2"
            placeholder="Description..."
          />
          <div className="flex gap-2">
            <button
              onClick={saveEditing}
              className="bg-black text-white px-3 py-1 text-xs font-bold hover:opacity-80"
            >
              SAVE
            </button>
            <button
              onClick={cancelEditing}
              className="bg-white text-black border border-black px-3 py-1 text-xs font-bold hover:bg-neutral-100"
            >
              CANCEL
            </button>
          </div>
        </div>
      ) : (
        <div
          onDoubleClick={() => startEditing('description')}
          className={`text-sm mb-4 font-normal line-clamp-3 break-words cursor-pointer hover:bg-black/5 rounded px-1 -mx-1 transition-colors select-none ${!task.description ? 'text-neutral-400 italic' : 'text-neutral-600'}`}
          title="Double-click to edit"
        >
          {task.description || "Double-click to add description..."}
        </div>
      )}

      <div className="mt-auto pt-4 border-t border-neutral-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-neutral-400">
            {new Date(task.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
          </span>
          {task.comments && task.comments.length > 0 && (
            <div className="flex items-center gap-1 text-xs font-bold text-neutral-400">
              <MessageSquare size={12} />
              <span>{task.comments.length}</span>
            </div>
          )}
        </div>

        <div className="flex gap-2">
          {task.status !== TaskStatus.TODO && (
            <button
              onClick={() => onMove(task, 'prev')}
              className="p-1.5 border border-transparent hover:border-black hover:bg-neutral-100 transition-all rounded-none"
              title="Move Back"
            >
              <ArrowLeft size={16} />
            </button>
          )}
          {task.status !== TaskStatus.DONE && (
            <button
              onClick={() => onMove(task, 'next')}
              className="p-1.5 border border-black bg-black text-white hover:bg-neutral-800 transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,0.2)] hover:shadow-none hover:translate-x-[1px] hover:translate-y-[1px]"
              title="Move Forward"
            >
              <ArrowRight size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// --- Create Modal Component ---

interface CreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (task: { title: string, description: string, priority: Priority }) => void;
}

const CreateModal: React.FC<CreateModalProps> = ({
  isOpen,
  onClose,
  onSubmit
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>(Priority.NORMAL);

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setTitle('');
      setDescription('');
      setPriority(Priority.NORMAL);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSubmit({ title, description, priority });
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white border-2 border-black w-full max-w-lg shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex flex-col max-h-[90vh]">
        <div className="flex justify-between items-center p-6 border-b-2 border-black">
          <h2 className="text-xl font-bold uppercase tracking-tight">New Ticket</h2>
          <button onClick={onClose} className="p-2 hover:bg-neutral-100 transition-colors">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4 overflow-y-auto">
          <div>
            <label className="block text-xs font-bold uppercase mb-2">Title</label>
            <input
              autoFocus
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border-2 border-neutral-200 p-3 focus:border-black focus:outline-none transition-colors font-medium placeholder:text-neutral-300"
              placeholder="What needs to be done?"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase mb-2">Priority</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {Object.values(Priority).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={`
                    p-2 text-xs border-2 text-center font-bold transition-all
                    ${priority === p
                      ? 'border-black bg-black text-white shadow-[2px_2px_0px_0px_rgba(0,0,0,0.5)]'
                      : 'border-neutral-200 bg-white text-neutral-600 hover:border-black'}
                  `}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase mb-2">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="w-full border-2 border-neutral-200 p-3 focus:border-black focus:outline-none transition-colors resize-none placeholder:text-neutral-300"
              placeholder="Add details, context, or requirements..."
            />
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 font-bold border-2 border-transparent hover:bg-neutral-100"
            >
              CANCEL
            </button>
            <button
              type="submit"
              disabled={!title.trim()}
              className="px-6 py-3 bg-black text-white font-bold border-2 border-black hover:bg-neutral-800 disabled:opacity-50 disabled:cursor-not-allowed shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all"
            >
              CREATE TICKET
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- Task Detail Modal Component ---

interface TaskDetailModalProps {
  task: Task | null;
  onClose: () => void;
  onUpdate: (id: string, updates: Partial<Task>) => void;
}

const TaskDetailModal: React.FC<TaskDetailModalProps> = ({
  task,
  onClose,
  onUpdate
}) => {
  const [commentText, setCommentText] = useState('');
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [isEditingDesc, setIsEditingDesc] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const commentsEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (task) {
      setEditTitle(task.title);
      setEditDesc(task.description || '');
      setCommentText('');
    }
  }, [task]);

  // Scroll to bottom of comments when they change or modal opens
  useEffect(() => {
    if (task?.comments) {
      commentsEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [task?.comments, task]);

  if (!task) return null;

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    const newComment: Comment = {
      id: crypto.randomUUID(),
      text: commentText,
      created_at: new Date().toISOString()
    };

    const updatedComments = [...(task.comments || []), newComment];
    onUpdate(task.id, { comments: updatedComments });
    setCommentText('');
  };

  const handleSaveTitle = () => {
    if (editTitle.trim() !== task.title) {
      onUpdate(task.id, { title: editTitle });
    }
    setIsEditingTitle(false);
  };

  const handleSaveDesc = () => {
    if (editDesc !== task.description) {
      onUpdate(task.id, { description: editDesc });
    }
    setIsEditingDesc(false);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 md:p-8">
      {/* Click outside to close */}
      <div className="absolute inset-0" onClick={onClose}></div>

      <div className="bg-white border-2 border-black w-full max-w-4xl h-[90vh] md:h-[80vh] shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] flex flex-col md:flex-row relative z-10 overflow-hidden">

        {/* Left Side: Task Details */}
        <div className="flex-1 flex flex-col border-b-2 md:border-b-0 md:border-r-2 border-black overflow-y-auto">
          {/* Header */}
          <div className="p-6 border-b-2 border-dashed border-neutral-200 bg-neutral-50 flex justify-between items-start">
            <div className="flex flex-col gap-3">
              <div className="flex gap-2">
                <Badge variant="black">{task.status}</Badge>
                <Badge>{task.priority}</Badge>
              </div>
              <div className="text-xs font-mono text-neutral-400">
                ID: {task.id.slice(0, 8)} • Created: {new Date(task.created_at).toLocaleDateString()}
              </div>
            </div>
            {/* Mobile close button */}
            <button onClick={onClose} className="md:hidden p-2 hover:bg-neutral-200 rounded-full">
              <X size={20} />
            </button>
          </div>

          <div className="p-6 flex-1">
            {/* Title Edit */}
            <div className="mb-6">
              <label className="block text-xs font-bold uppercase text-neutral-400 mb-2">Title</label>
              {isEditingTitle ? (
                <div className="flex gap-2 flex-col">
                  <input
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full text-2xl font-bold p-2 border-2 border-black focus:outline-none"
                    autoFocus
                    onKeyDown={(e) => e.key === 'Enter' && handleSaveTitle()}
                  />
                  <div className="flex gap-2">
                    <button onClick={handleSaveTitle} className="bg-black text-white text-xs font-bold px-3 py-1">SAVE</button>
                    <button onClick={() => setIsEditingTitle(false)} className="border border-black text-xs font-bold px-3 py-1">CANCEL</button>
                  </div>
                </div>
              ) : (
                <h1
                  onClick={() => setIsEditingTitle(true)}
                  className="text-2xl md:text-3xl font-black leading-tight cursor-pointer hover:bg-neutral-100 -mx-2 px-2 py-1 rounded transition-colors"
                >
                  {task.title}
                </h1>
              )}
            </div>

            {/* Description Edit */}
            <div>
              <label className="block text-xs font-bold uppercase text-neutral-400 mb-2">Description</label>
              {isEditingDesc ? (
                <div className="flex gap-2 flex-col">
                  <textarea
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    className="w-full min-h-[200px] p-4 text-base border-2 border-black focus:outline-none resize-y"
                    autoFocus
                  />
                  <div className="flex gap-2">
                    <button onClick={handleSaveDesc} className="bg-black text-white text-xs font-bold px-3 py-1">SAVE</button>
                    <button onClick={() => setIsEditingDesc(false)} className="border border-black text-xs font-bold px-3 py-1">CANCEL</button>
                  </div>
                </div>
              ) : (
                <div
                  onClick={() => setIsEditingDesc(true)}
                  className={`text-base leading-relaxed whitespace-pre-wrap cursor-pointer hover:bg-neutral-100 -mx-2 px-2 py-2 rounded transition-colors min-h-[100px] ${!task.description ? 'text-neutral-400 italic' : 'text-neutral-800'}`}
                >
                  {task.description || 'No description provided. Click to add...'}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Comments */}
        <div className="w-full md:w-[350px] lg:w-[400px] flex flex-col bg-neutral-50 shrink-0">
          <div className="p-4 border-b-2 border-black bg-white flex justify-between items-center">
            <h3 className="font-bold flex items-center gap-2">
              <MessageSquare size={18} />
              COMMENTS
            </h3>
            <button onClick={onClose} className="hidden md:block p-2 hover:bg-neutral-100 transition-colors">
              <X size={20} />
            </button>
          </div>

          {/* Comments List */}
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
            {(!task.comments || task.comments.length === 0) && (
              <div className="text-center py-10 text-neutral-400">
                <p className="text-sm">No comments yet.</p>
                <p className="text-xs">Start the discussion below.</p>
              </div>
            )}

            {task.comments?.map((comment) => (
              <div key={comment.id} className="bg-white border border-neutral-200 p-3 shadow-sm rounded-tr-xl rounded-bl-xl rounded-br-xl">
                <p className="text-sm text-neutral-800 whitespace-pre-wrap mb-2">{comment.text}</p>
                <div className="text-[10px] font-mono text-neutral-400 text-right">
                  {new Date(comment.created_at).toLocaleString(undefined, {
                    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                  })}
                </div>
              </div>
            ))}
            <div ref={commentsEndRef} />
          </div>

          {/* Comment Input */}
          <div className="p-4 bg-white border-t-2 border-black">
            <form onSubmit={handleAddComment} className="flex flex-col gap-2">
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a comment..."
                className="w-full p-3 text-sm border-2 border-neutral-200 focus:border-black outline-none resize-none h-24 bg-neutral-50 focus:bg-white transition-colors"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleAddComment(e);
                  }
                }}
              />
              <div className="flex justify-between items-center">
                <span className="text-[10px] text-neutral-400">Enter to send</span>
                <button
                  type="submit"
                  disabled={!commentText.trim()}
                  className="bg-black text-white px-4 py-2 text-xs font-bold flex items-center gap-2 disabled:opacity-50 hover:bg-neutral-800 transition-colors"
                >
                  POST <Send size={12} />
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Main App Component ---

const PRIORITY_WEIGHT = {
  [Priority.PRIORITY]: 5,
  [Priority.NORMAL]: 4,
  [Priority.LESS_PRIO]: 3,
  [Priority.FUTURE]: 2,
  [Priority.FOR_V2]: 1,
};

type SortField = 'created_at' | 'priority';
type SortDirection = 'asc' | 'desc';

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);
  const [viewingTask, setViewingTask] = useState<Task | null>(null);

  // Filtering & Sorting State
  const [selectedPriorities, setSelectedPriorities] = useState<Priority[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);

  // Changed default sort to Priority DESC
  const [sortConfig, setSortConfig] = useState<{ field: SortField, direction: SortDirection }>({
    field: 'priority',
    direction: 'desc'
  });

  // Load tasks
  const fetchTasks = async () => {
    try {
      setLoading(true);
      const data = await taskService.getTasks();
      setTasks(data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // CRUD Handlers
  const handleCreateTask = async (taskData: { title: string, description: string, priority: Priority }) => {
    try {
      const newTask = await taskService.createTask({
        ...taskData,
        status: TaskStatus.TODO
      });
      setTasks(prev => [newTask, ...prev]);
      setIsModalOpen(false);
    } catch (error) {
      console.error('Error creating task:', error);
    }
  };

  const handleUpdateTask = async (id: string, updates: Partial<Task>) => {
    // Optimistic update
    setTasks(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));

    // Update the viewing task as well if it's the one being modified
    if (viewingTask && viewingTask.id === id) {
      setViewingTask(prev => prev ? { ...prev, ...updates } : null);
    }

    try {
      await taskService.updateTask(id, updates);
    } catch (error) {
      console.error('Error updating task:', error);
      // In a real app, revert state here or re-fetch
      fetchTasks();
    }
  };

  const handleDeleteTask = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this ticket?')) return;
    try {
      await taskService.deleteTask(id);
      setTasks(prev => prev.filter(t => t.id !== id));
      if (viewingTask?.id === id) setViewingTask(null);
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  const handleMoveTask = async (task: Task, direction: 'next' | 'prev') => {
    const statusOrder = [TaskStatus.TODO, TaskStatus.IN_PROGRESS, TaskStatus.DONE];
    const currentIndex = statusOrder.indexOf(task.status);
    const newIndex = direction === 'next' ? currentIndex + 1 : currentIndex - 1;

    if (newIndex >= 0 && newIndex < statusOrder.length) {
      const newStatus = statusOrder[newIndex];
      // Optimistic update
      setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: newStatus } : t));

      try {
        await taskService.updateTask(task.id, { status: newStatus });
      } catch (error) {
        // Revert on error
        console.error('Error moving task:', error);
        setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: task.status } : t));
      }
    }
  };

  // Filter & Sort Logic
  const togglePriority = (p: Priority) => {
    setSelectedPriorities(prev =>
      prev.includes(p)
        ? prev.filter(item => item !== p)
        : [...prev, p]
    );
  };

  const handleSortChange = (field: SortField, direction: SortDirection) => {
    setSortConfig({ field, direction });
    setSortOpen(false);
  };

  const filteredAndSortedTasks = useMemo(() => {
    // 1. Filter
    let result = tasks.filter(t => {
      const matchesPriority = selectedPriorities.length === 0 || selectedPriorities.includes(t.priority);
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch = !query ||
        t.title.toLowerCase().includes(query) ||
        (t.description && t.description.toLowerCase().includes(query));
      return matchesPriority && matchesSearch;
    });

    // 2. Sort
    result.sort((a, b) => {
      let comparison = 0;
      if (sortConfig.field === 'priority') {
        const weightA = PRIORITY_WEIGHT[a.priority] || 0;
        const weightB = PRIORITY_WEIGHT[b.priority] || 0;
        comparison = weightA - weightB;
      } else {
        // Created At
        comparison = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      }
      return sortConfig.direction === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [tasks, selectedPriorities, searchQuery, sortConfig]);

  const tasksByStatus = {
    [TaskStatus.TODO]: filteredAndSortedTasks.filter(t => t.status === TaskStatus.TODO),
    [TaskStatus.IN_PROGRESS]: filteredAndSortedTasks.filter(t => t.status === TaskStatus.IN_PROGRESS),
    [TaskStatus.DONE]: filteredAndSortedTasks.filter(t => t.status === TaskStatus.DONE),
  };

  // Render helpers
  const ColumnHeader = ({ title, count, icon }: { title: string, count: number, icon: any }) => (
    <div className="flex items-center justify-between mb-6 pb-2 border-b-2 border-black">
      <div className="flex items-center gap-2">
        {icon}
        <h2 className="font-bold text-lg uppercase tracking-wide">{title}</h2>
      </div>
      <span className="bg-black text-white text-xs font-bold px-2 py-1 rounded-full min-w-[24px] text-center">
        {count}
      </span>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#fcfcfc] text-black">
      {/* Invoice Generator Overlay */}
      {isInvoiceOpen && (
        <InvoiceGenerator onClose={() => setIsInvoiceOpen(false)} />
      )}

      {/* Task Detail Modal */}
      {viewingTask && (
        <TaskDetailModal
          task={viewingTask}
          onClose={() => setViewingTask(null)}
          onUpdate={handleUpdateTask}
        />
      )}

      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b-2 border-black px-4 py-4 md:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-8 h-8 bg-black flex items-center justify-center text-white">
              <CheckSquare size={20} />
            </div>
            <h1 className="text-2xl font-black tracking-tighter">MRDN</h1>
            <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[10px] font-bold ${supabase ? 'bg-green-50 text-green-700 border-green-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
              <div className={`w-1.5 h-1.5 rounded-full ${supabase ? 'bg-green-500' : 'bg-amber-500 animate-pulse'}`}></div>
              {supabase ? 'SUPABASE CONNECTED' : 'LOCAL STORAGE MODE'}
            </div>
          </div>

          {/* Search Bar */}
          <div className="flex-1 max-w-lg w-full">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 group-focus-within:text-black transition-colors" size={18} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="SEARCH TASKS..."
                className="w-full pl-10 pr-4 py-2 border-2 border-neutral-200 focus:border-black outline-none font-bold text-sm uppercase placeholder:font-medium placeholder:text-neutral-300 transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-black"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* Invoice Button */}
            <button
              onClick={() => setIsInvoiceOpen(true)}
              className="flex items-center gap-2 px-3 py-2 border-2 border-black bg-white hover:bg-neutral-100 font-bold text-sm transition-all"
              title="Invoice Generator"
            >
              <FileText size={16} />
              <span className="hidden sm:inline">INVOICES</span>
            </button>

            {/* Sort Dropdown */}
            <div className="relative">
              <button
                onClick={() => setSortOpen(!sortOpen)}
                className={`flex items-center gap-2 px-3 py-2 border-2 font-bold text-sm transition-all
                  ${sortOpen ? 'bg-black text-white border-black' : 'bg-white text-black border-black hover:bg-neutral-100'}
                `}
              >
                <ArrowUpDown size={16} />
              </button>
              {sortOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setSortOpen(false)} />
                  <div className="absolute right-0 top-full mt-2 w-56 bg-white border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] z-20 flex flex-col">
                    <div className="p-3 border-b-2 border-black bg-neutral-50">
                      <span className="text-xs font-bold uppercase text-neutral-500">Sort By</span>
                    </div>
                    {[
                      { label: 'Date: Newest First', field: 'created_at', dir: 'desc' },
                      { label: 'Date: Oldest First', field: 'created_at', dir: 'asc' },
                      { label: 'Priority: High to Low', field: 'priority', dir: 'desc' },
                      { label: 'Priority: Low to High', field: 'priority', dir: 'asc' },
                    ].map((opt) => (
                      <button
                        key={`${opt.field}-${opt.dir}`}
                        onClick={() => handleSortChange(opt.field as SortField, opt.dir as SortDirection)}
                        className={`px-4 py-3 text-left hover:bg-neutral-100 text-sm border-b border-neutral-100 last:border-0 transition-colors flex justify-between
                          ${sortConfig.field === opt.field && sortConfig.direction === opt.dir ? 'font-bold bg-neutral-50' : ''}
                        `}
                      >
                        {opt.label}
                        {sortConfig.field === opt.field && sortConfig.direction === opt.dir && <Check size={16} />}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Filter Dropdown */}
            <div className="relative">
              <button
                onClick={() => setFilterOpen(!filterOpen)}
                className={`flex items-center gap-2 px-4 py-2 border-2 font-bold text-sm transition-all
                  ${selectedPriorities.length > 0 || filterOpen ? 'bg-black text-white border-black' : 'bg-white text-black border-black hover:bg-neutral-100'}
                `}
              >
                <Filter size={16} />
                <span className="uppercase hidden sm:inline">
                  {selectedPriorities.length > 0 ? `FILTER (${selectedPriorities.length})` : 'FILTER'}
                </span>
              </button>

              {filterOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setFilterOpen(false)} />
                  <div className="absolute right-0 top-full mt-2 w-64 bg-white border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] z-20 flex flex-col">
                    <div className="p-3 border-b-2 border-black flex justify-between items-center bg-neutral-50">
                      <span className="text-xs font-bold uppercase text-neutral-500">Select Priorities</span>
                      {selectedPriorities.length > 0 && (
                        <button
                          onClick={() => setSelectedPriorities([])}
                          className="text-xs font-bold underline hover:text-red-600"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                    {Object.values(Priority).map(p => {
                      const isSelected = selectedPriorities.includes(p);
                      return (
                        <button
                          key={p}
                          onClick={() => togglePriority(p)}
                          className={`
                            px-4 py-3 flex items-center justify-between text-left hover:bg-neutral-100 text-sm border-b border-neutral-100 last:border-0 transition-colors
                            ${isSelected ? 'font-bold bg-neutral-50' : ''}
                          `}
                        >
                          <span>{p}</span>
                          {isSelected && <Check size={16} className="text-black" />}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            {/* Create Button */}
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 px-3 sm:px-5 py-2 bg-black text-white border-2 border-black font-bold text-sm shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)] hover:translate-y-[2px] hover:translate-x-[2px] hover:shadow-none transition-all"
            >
              <Plus size={18} />
              <span className="hidden md:inline">NEW TICKET</span>
              <span className="md:hidden">NEW</span>
            </button>
          </div>
        </div>
      </header>

      {/* Active Filters Bar */}
      {selectedPriorities.length > 0 && (
        <div className="bg-white border-b border-neutral-200 py-3 px-4 md:px-8">
          <div className="max-w-7xl mx-auto flex items-center gap-2 overflow-x-auto no-scrollbar">
            <span className="text-xs font-bold text-neutral-400 uppercase mr-2">Filtering by:</span>
            {selectedPriorities.map(p => (
              <button
                key={p}
                onClick={() => togglePriority(p)}
                className="flex items-center gap-1 bg-black text-white text-xs font-bold px-3 py-1.5 whitespace-nowrap group hover:bg-neutral-800 transition-colors"
              >
                {p}
                <X size={12} className="text-neutral-400 group-hover:text-white" />
              </button>
            ))}
            <button
              onClick={() => setSelectedPriorities([])}
              className="text-xs font-bold text-neutral-500 hover:text-black ml-2 whitespace-nowrap"
            >
              CLEAR ALL
            </button>
          </div>
        </div>
      )}

      {/* Main Board */}
      <main className="flex-1 overflow-x-hidden">
        <div className="max-w-7xl mx-auto p-4 md:p-8">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-64 text-neutral-400">
              <Loader2 size={48} className="animate-spin mb-4 text-black" />
              <p className="font-mono text-sm">LOADING TICKETS...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* TODO Column */}
              <section className="flex flex-col h-full">
                <ColumnHeader
                  title="To Do"
                  count={tasksByStatus[TaskStatus.TODO].length}
                  icon={<AlertCircle size={20} />}
                />
                <div className="flex-1">
                  {tasksByStatus[TaskStatus.TODO].map(task => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onMove={handleMoveTask}
                      onDelete={handleDeleteTask}
                      onUpdate={handleUpdateTask}
                      onView={setViewingTask}
                    />
                  ))}
                  {tasksByStatus[TaskStatus.TODO].length === 0 && (
                    <div className="border-2 border-dashed border-neutral-200 p-8 text-center text-neutral-400 font-mono text-sm">
                      {searchQuery || selectedPriorities.length > 0 ? 'NO MATCHING TASKS' : 'NO TASKS'}
                    </div>
                  )}
                </div>
              </section>

              {/* IN PROGRESS Column */}
              <section className="flex flex-col h-full">
                <ColumnHeader
                  title="In Progress"
                  count={tasksByStatus[TaskStatus.IN_PROGRESS].length}
                  icon={<Loader2 size={20} />}
                />
                <div className="flex-1">
                  {tasksByStatus[TaskStatus.IN_PROGRESS].map(task => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onMove={handleMoveTask}
                      onDelete={handleDeleteTask}
                      onUpdate={handleUpdateTask}
                      onView={setViewingTask}
                    />
                  ))}
                  {tasksByStatus[TaskStatus.IN_PROGRESS].length === 0 && (
                    <div className="border-2 border-dashed border-neutral-200 p-8 text-center text-neutral-400 font-mono text-sm">
                      {searchQuery || selectedPriorities.length > 0 ? 'NO MATCHING TASKS' : 'NO ACTIVE TASKS'}
                    </div>
                  )}
                </div>
              </section>

              {/* DONE Column */}
              <section className="flex flex-col h-full">
                <ColumnHeader
                  title="Done"
                  count={tasksByStatus[TaskStatus.DONE].length}
                  icon={<CheckSquare size={20} />}
                />
                <div className="flex-1">
                  {tasksByStatus[TaskStatus.DONE].map(task => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onMove={handleMoveTask}
                      onDelete={handleDeleteTask}
                      onUpdate={handleUpdateTask}
                      onView={setViewingTask}
                    />
                  ))}
                  {tasksByStatus[TaskStatus.DONE].length === 0 && (
                    <div className="border-2 border-dashed border-neutral-200 p-8 text-center text-neutral-400 font-mono text-sm">
                      {searchQuery || selectedPriorities.length > 0 ? 'NO MATCHING TASKS' : 'NOTHING DONE YET'}
                    </div>
                  )}
                </div>
              </section>
            </div>
          )}
        </div>
      </main>

      <CreateModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateTask}
      />
    </div>
  );
}