'use client';

import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Bell, User, LogOut, Plus, Trash2, Save } from 'lucide-react';

// Mock authentication state - in real app, this would connect to Supabase
type User = {
  id: string;
  email: string;
  name: string;
};

const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate auth check
    setTimeout(() => {
      setUser({ id: 'user-123', email: 'student@example.com', name: 'Alex Study' });
      setLoading(false);
    }, 1000);
  }, []);

  const signOut = () => setUser(null);
  const signIn = (email: string, password: string) => {
    setUser({ id: 'user-123', email, name: 'Alex Study' });
  };

  return { user, loading, signOut, signIn };
};

// Mock MongoDB operations - in real app, these would be API calls
const useQuietHours = (userId: string | undefined) => {
  const [quietHours, setQuietHours] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (userId) {
      // Simulate loading existing quiet hours
      setLoading(true);
      setTimeout(() => {
        setQuietHours([
          {
            id: '1',
            userId,
            title: 'Morning Study Session',
            startTime: '09:00',
            endTime: '11:00',
            days: ['monday', 'wednesday', 'friday'],
            active: true,
            createdAt: new Date().toISOString()
          },
          {
            id: '2',
            userId,
            title: 'Evening Focus Time',
            startTime: '19:00',
            endTime: '21:00',
            days: ['tuesday', 'thursday'],
            active: true,
            createdAt: new Date().toISOString()
          }
        ]);
        setLoading(false);
      }, 500);
    }
  }, [userId]);

  const addQuietHour = (quietHour: any) => {
    const newQuietHour = {
      ...quietHour,
      id: Date.now().toString(),
      userId,
      createdAt: new Date().toISOString(),
      active: true
    };
    setQuietHours(prev => [...prev, newQuietHour]);
  };

  const updateQuietHour = (id: string, updates: any) => {
    setQuietHours(prev => prev.map(qh => 
      qh.id === id ? { ...qh, ...updates } : qh
    ));
  };

  const deleteQuietHour = (id: string) => {
    setQuietHours(prev => prev.filter(qh => qh.id !== id));
  };

  return { quietHours, loading, addQuietHour, updateQuietHour, deleteQuietHour };
};

const LoginForm = ({ onSignIn }: { onSignIn: (email: string, password: string) => void }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email && password) {
      onSignIn(email, password);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 bg-indigo-600 rounded-full flex items-center justify-center mb-4">
            <Clock className="text-white w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Quiet Hours Scheduler</h1>
          <p className="text-gray-600 mt-2">Schedule your focused study sessions</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="student@example.com"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
          >
            Sign In
          </button>
        </form>

        <div className="mt-4 text-center text-sm text-gray-600">
          Demo credentials: any email/password works
        </div>
      </div>
    </div>
  );
};

const QuietHourForm = ({ 
  onSave, 
  onCancel, 
  editingHour = null 
}: { 
  onSave: (data: any) => void; 
  onCancel: () => void; 
  editingHour?: any | null;
}) => {
  const [formData, setFormData] = useState({
    title: '',
    startTime: '',
    endTime: '',
    days: [] as string[]
  });

  useEffect(() => {
    if (editingHour) {
      setFormData({
        title: editingHour.title,
        startTime: editingHour.startTime,
        endTime: editingHour.endTime,
        days: [...editingHour.days]
      });
    }
  }, [editingHour]);

  const dayOptions = [
    { value: 'monday', label: 'Monday' },
    { value: 'tuesday', label: 'Tuesday' },
    { value: 'wednesday', label: 'Wednesday' },
    { value: 'thursday', label: 'Thursday' },
    { value: 'friday', label: 'Friday' },
    { value: 'saturday', label: 'Saturday' },
    { value: 'sunday', label: 'Sunday' }
  ];

  const handleDayToggle = (day: string) => {
    setFormData(prev => ({
      ...prev,
      days: prev.days.includes(day)
        ? prev.days.filter(d => d !== day)
        : [...prev.days, day]
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.days.length === 0) {
      alert('Please select at least one day');
      return;
    }
    if (formData.startTime >= formData.endTime) {
      alert('End time must be after start time');
      return;
    }
    if (!formData.title || !formData.startTime || !formData.endTime) {
      alert('Please fill in all fields');
      return;
    }
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          {editingHour ? 'Edit' : 'Create'} Quiet Hour
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Title
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Study Session"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Start Time
              </label>
              <input
                type="time"
                value={formData.startTime}
                onChange={(e) => setFormData(prev => ({ ...prev, startTime: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                End Time
              </label>
              <input
                type="time"
                value={formData.endTime}
                onChange={(e) => setFormData(prev => ({ ...prev, endTime: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Days
            </label>
            <div className="space-y-2">
              {dayOptions.map(({ value, label }) => (
                <label key={value} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.days.includes(value)}
                    onChange={() => handleDayToggle(value)}
                    className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">{label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              className="flex-1 bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4" />
              {editingHour ? 'Update' : 'Create'}
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const QuietHourCard = ({ 
  quietHour, 
  onEdit, 
  onDelete, 
  onToggle 
}: { 
  quietHour: any; 
  onEdit: (hour: any) => void; 
  onDelete: (id: string) => void; 
  onToggle: (id: string, active: boolean) => void; 
}) => {
  const formatDays = (days: string[]) => {
    const dayMap: Record<string, string> = {
      monday: 'Mon', tuesday: 'Tue', wednesday: 'Wed',
      thursday: 'Thu', friday: 'Fri', saturday: 'Sat', sunday: 'Sun'
    };
    return days.map(day => dayMap[day]).join(', ');
  };

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  return (
    <div className={`bg-white rounded-lg shadow-md p-4 border-l-4 ${
      quietHour.active ? 'border-l-green-500' : 'border-l-gray-300'
    }`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {quietHour.title}
          </h3>
          <div className="space-y-1 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span>
                {formatTime(quietHour.startTime)} - {formatTime(quietHour.endTime)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span>{formatDays(quietHour.days)}</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <label className="flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={quietHour.active}
              onChange={() => onToggle(quietHour.id, !quietHour.active)}
              className="sr-only"
            />
            <div className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              quietHour.active ? 'bg-green-600' : 'bg-gray-200'
            }`}>
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                quietHour.active ? 'translate-x-6' : 'translate-x-1'
              }`} />
            </div>
          </label>
          
          <button
            type="button"
            onClick={() => onEdit(quietHour)}
            className="p-1 text-gray-400 hover:text-indigo-600 transition-colors"
            aria-label="Edit"
          >
            <Calendar className="w-4 h-4" />
          </button>
          
          <button
            type="button"
            onClick={() => onDelete(quietHour.id)}
            className="p-1 text-gray-400 hover:text-red-600 transition-colors"
            aria-label="Delete"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

const Dashboard = ({ user, onSignOut }: { user: User; onSignOut: () => void }) => {
  const { quietHours, loading, addQuietHour, updateQuietHour, deleteQuietHour } = useQuietHours(user.id);
  const [showForm, setShowForm] = useState(false);
  const [editingHour, setEditingHour] = useState<any | null>(null);

  const handleSave = (formData: any) => {
    if (editingHour) {
      updateQuietHour(editingHour.id, formData);
      setEditingHour(null);
    } else {
      addQuietHour(formData);
    }
    setShowForm(false);
  };

  const handleEdit = (quietHour: any) => {
    setEditingHour(quietHour);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this quiet hour?')) {
      deleteQuietHour(id);
    }
  };

  const handleToggle = (id: string, active: boolean) => {
    updateQuietHour(id, { active });
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingHour(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center">
                <Clock className="text-white w-5 h-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Quiet Hours</h1>
                <p className="text-sm text-gray-600">Schedule your focused study time</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <User className="w-4 h-4" />
                <span>{user.email}</span>
              </div>
              <button
                type="button"
                onClick={onSignOut}
                className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Your Quiet Hours</h2>
            <p className="text-gray-600 mt-1">
              You'll receive email reminders 10 minutes before each session starts
            </p>
          </div>
          
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Quiet Hour
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center">
                <Calendar className="w-6 h-6 text-indigo-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Total Sessions</p>
                <p className="text-2xl font-bold text-gray-900">{quietHours.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Bell className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Active Sessions</p>
                <p className="text-2xl font-bold text-gray-900">
                  {quietHours.filter((qh: any) => qh.active).length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Next Session</p>
                <p className="text-lg font-bold text-gray-900">Tomorrow 9:00 AM</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quiet Hours List */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full mx-auto"></div>
            <p className="text-gray-600 mt-4">Loading your quiet hours...</p>
          </div>
        ) : quietHours.length === 0 ? (
          <div className="text-center py-12">
            <Clock className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No quiet hours scheduled</h3>
            <p className="text-gray-600 mb-6">Create your first quiet hour to get started with focused study sessions</p>
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors flex items-center gap-2 mx-auto"
            >
              <Plus className="w-4 h-4" />
              Create Your First Quiet Hour
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {quietHours.map((quietHour: any) => (
              <QuietHourCard
                key={quietHour.id}
                quietHour={quietHour}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onToggle={handleToggle}
              />
            ))}
          </div>
        )}

        {/* CRON Info */}
        <div className="mt-12 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <div className="flex items-start gap-3">
            <Bell className="w-6 h-6 text-blue-600 mt-1" />
            <div>
              <h3 className="text-lg font-semibold text-blue-900 mb-2">Email Reminders</h3>
              <p className="text-blue-800 text-sm mb-2">
                Our system automatically sends you email reminders 10 minutes before each scheduled quiet hour begins.
              </p>
              <ul className="text-blue-700 text-sm space-y-1">
                <li>• No overlapping notifications - one reminder per user at a time</li>
                <li>• Reminders only sent for active sessions</li>
                <li>• Data securely stored in MongoDB</li>
                <li>• CRON jobs run every minute to check for upcoming sessions</li>
              </ul>
            </div>
          </div>
        </div>
      </main>

      {/* Form Modal */}
      {showForm && (
        <QuietHourForm
          onSave={handleSave}
          onCancel={handleCancel}
          editingHour={editingHour}
        />
      )}
    </div>
  );
};

export default function QuietHoursScheduler() {
  const { user, loading, signOut, signIn } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return user ? (
    <Dashboard user={user} onSignOut={signOut} />
  ) : (
    <LoginForm onSignIn={signIn} />
  );
}