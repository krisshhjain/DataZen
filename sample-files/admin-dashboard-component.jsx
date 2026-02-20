// Sample: Admin Dashboard Component
// Location: app/admin/dashboard/page.js
// Demonstrates real-time analytics and user management UI

"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

export default function AdminDashboard() {
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [storageStats, setStorageStats] = useState({
    totalUsed: 0,
    totalLimit: 0,
    userCount: 0
  });
  const [loading, setLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);

  // Check admin authentication on page load
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/admin/users', {
          credentials: 'include'
        });
        
        if (!response.ok) {
          router.push('/admin/login');
          return;
        }
        
        setIsAuthorized(true);
      } catch (err) {
        console.error('Authentication error:', err);
        router.push('/admin/login');
      }
    };

    checkAuth();
  }, [router]);

  // Fetch dashboard data
  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!isAuthorized) return;
      
      setLoading(true);
      
      try {
        // Fetch users
        const usersRes = await fetch('/api/admin/users', {
          credentials: 'include'
        });
        const usersData = await usersRes.json();
        setUsers(usersData.users || []);
        
        // Fetch temporary users
        const tempRes = await fetch('/api/admin/temporary-users', {
          credentials: 'include'
        });
        const tempData = await tempRes.json();
        
        // Calculate storage statistics
        const allUsers = [...(usersData.users || []), ...(tempData.users || [])];
        const totalUsed = allUsers.reduce((acc, user) => acc + (user.storageUsed || 0), 0);
        const totalLimit = allUsers.reduce((acc, user) => acc + (user.storageLimit || 0), 0);
        
        setStorageStats({
          totalUsed,
          totalLimit,
          userCount: allUsers.length
        });
        
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [isAuthorized]);

  // Format bytes to human-readable format
  const formatStorage = (bytes) => {
    const gb = bytes / (1024 * 1024 * 1024);
    return gb < 1 ? `${(bytes / (1024 * 1024)).toFixed(2)} MB` : `${gb.toFixed(2)} GB`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-2">System Overview & User Management</p>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Total Users */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-gray-500 text-sm font-medium">Total Users</h3>
            <p className="text-3xl font-bold text-blue-600 mt-2">{storageStats.userCount}</p>
          </div>

          {/* Storage Used */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-gray-500 text-sm font-medium">Storage Used</h3>
            <p className="text-3xl font-bold text-green-600 mt-2">
              {formatStorage(storageStats.totalUsed)}
            </p>
          </div>

          {/* Storage Available */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-gray-500 text-sm font-medium">Total Capacity</h3>
            <p className="text-3xl font-bold text-purple-600 mt-2">
              {formatStorage(storageStats.totalLimit)}
            </p>
          </div>
        </div>

        {/* Storage Usage Chart */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Storage Overview</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={[
                  { name: 'Used', value: storageStats.totalUsed },
                  { name: 'Available', value: storageStats.totalLimit - storageStats.totalUsed }
                ]}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label
              >
                <Cell fill="#3B82F6" />
                <Cell fill="#E5E7EB" />
              </Pie>
              <Tooltip formatter={(value) => formatStorage(value)} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b">
            <h2 className="text-xl font-semibold">User Management</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Storage Used
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {users.slice(0, 10).map((user) => (
                  <tr key={user._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">{user.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{user.userId}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {formatStorage(user.storageUsed || 0)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        user.blocked ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                      }`}>
                        {user.blocked ? 'Blocked' : 'Active'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

// Full implementation includes:
// - Advanced analytics with multiple chart types
// - Real-time updates via WebSockets
// - User creation/editing modals
// - Bulk operations
// - Activity log viewer
// - Session management
// - Notification broadcasting
// - Maintenance mode controls
// - Forgot password request handling
// - Export functionality
