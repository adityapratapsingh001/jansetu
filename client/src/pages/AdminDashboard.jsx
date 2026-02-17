import { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { Navigate } from "react-router-dom";
import {
  Sparkles, Loader2, Users, FileText, DollarSign, MessageCircle,
  Trash2, Activity, CheckCircle, Edit, BarChart2, X, ArrowLeft
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import serverURL from "../../config";

export default function AdminDashboard() {
  const d = useAuth();
  const user = d.user;
  const l = d.loading;
  if (l) {
    return <div className="h-screen flex items-center justify-center">Checking permissions...</div>;
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (user.role !== 'admin') {
    return <Navigate to="/" replace />;
  }
  const [activeTab, setActiveTab] = useState("overview");
  const [stats, setStats] = useState(null);
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingProposal, setEditingProposal] = useState(null);
  const [analyticsView, setAnalyticsView] = useState(null);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [formData, setFormData] = useState({
    titleEn: "", titleHi: "", descEn: "", descHi: "", category: "Infrastructure", fundingTarget: 0
  });
  if (user && user.role !== 'admin') return <Navigate to="/" />;
  const fetchDashboardData = async () => {
    try {
      const [statsRes, propsRes] = await Promise.all([
        axios.get(`${serverURL}/api/admin/stats`),
        axios.get(`${serverURL}/api/proposals`)
      ]);
      setStats(statsRes.data);
      setProposals(propsRes.data);
    } catch (err) {
      console.error("Error loading admin data");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { fetchDashboardData(); }, []);
  const handleEditClick = (proposal) => {
    setEditingProposal({
      id: proposal._id,
      titleEn: proposal.title.en,
      titleHi: proposal.title.hi,
      descEn: proposal.description.en,
      descHi: proposal.description.hi,
      category: proposal.category,
      fundingTarget: proposal.crowdfunding?.targetAmount || 0,
      raisedAmount: proposal.crowdfunding?.raisedAmount || 0
    });
  };
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${serverURL}/api/proposals/${editingProposal.id}`, editingProposal);
      alert("Proposal Updated!");
      setEditingProposal(null);
      fetchDashboardData();
    } catch (err) {
      alert("Update Failed");
    }
  };
  const handleAnalyticsClick = async (proposal) => {
    setAnalyticsView(proposal);
    setAnalyticsData(null);
    try {
      const res = await axios.get(`${serverURL}/api/admin/proposal/${proposal._id}/analytics`);
      setAnalyticsData(res.data);
    } catch (err) {
      console.error("Failed to load analytics");
    }
  };
  const handleDelete = async (id) => {
    if (!confirm("Delete this proposal?")) return;
    await axios.delete(`${serverURL}/api/admin/proposal/${id}`);
    fetchDashboardData();
  };
  const toggleStatus = async (id) => {
    await axios.patch(`${serverURL}/api/admin/proposal/${id}/status`);
    fetchDashboardData();
  };
  const handleAutoTranslate = async () => {
    if (!formData.titleEn || !formData.descEn) {
      alert("Please fill in English Title and Description first.");
      return;
    }
    setIsTranslating(true);
    try {
      const titleRes = await axios.post(serverURL + "/api/proposals/translate", {
        text: formData.titleEn,
        to: "hi"
      });
      const descRes = await axios.post(serverURL + "/api/proposals/translate", {
        text: formData.descEn,
        to: "hi"
      });
      setFormData(prev => ({
        ...prev,
        titleHi: titleRes.data.translatedText,
        descHi: descRes.data.translatedText
      }));
    } catch (error) {
      console.error("Translation Failed", error);
      alert("Auto-translation failed. Check server console.");
    } finally {
      setIsTranslating(false);
    }
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(serverURL + "/api/proposals", formData);
      alert("Proposal Created Successfully!");
      setFormData({
        titleEn: "", titleHi: "",
        descEn: "", descHi: "",
        category: "Infrastructure",
        fundingTarget: 0
      });
    } catch (err) {
      alert("Error creating proposal");
    }
  };
  if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];
  return (
    <div className="min-h-screen bg-gray-100 flex font-sans">
      <div className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col fixed h-full z-10">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-blue-900 flex items-center gap-2"><Activity /> Admin Panel</h2>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <NavButton active={activeTab === 'overview'} onClick={() => setActiveTab("overview")} icon={<Activity size={20} />} label="Overview" />
          <NavButton active={activeTab === 'manage'} onClick={() => setActiveTab("manage")} icon={<FileText size={20} />} label="Manage Proposals" />
          <NavButton active={activeTab === 'create'} onClick={() => setActiveTab("create")} icon={<Sparkles size={20} />} label="Create New" />
        </nav>
      </div>
      <div className="flex-1 md:ml-64 p-8 overflow-y-auto min-h-screen">
        {activeTab === 'overview' && stats && (
          <div className="space-y-8 animate-fade-in">
            <h1 className="text-3xl font-bold text-gray-800">System Overview</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard title="Total Users" value={stats.totalUsers} icon={<Users />} color="blue" />
              <StatCard title="Verified" value={stats.verifiedUsers} icon={<CheckCircle />} color="green" />
              <StatCard title="Comments" value={stats.totalComments} icon={<MessageCircle />} color="purple" />
              <StatCard title="Funds Raised" value={`₹${stats.totalFunding.toLocaleString()}`} icon={<DollarSign />} color="orange" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h3 className="text-lg font-bold text-gray-700 mb-4">Project-wise Funding</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={proposals.filter(p => p.crowdfunding.enabled)}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="title.en" tick={{ fontSize: 10 }} interval={0} />
                      <YAxis />
                      <RechartsTooltip />
                      <Bar dataKey="crowdfunding.raisedAmount" fill="#4F46E5" name="Raised (₹)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h3 className="text-lg font-bold text-gray-700 mb-4">Proposal Status</h3>
                <div className="h-64 flex justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'Active', value: proposals.filter(p => p.status === 'active').length },
                          { name: 'Closed', value: proposals.filter(p => p.status === 'closed').length }
                        ]}
                        cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value"
                      >
                        <Cell fill="#10B981" />
                        <Cell fill="#EF4444" />
                      </Pie>
                      <RechartsTooltip />
                      <Legend verticalAlign="bottom" height={36} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}
        {activeTab === 'manage' && !analyticsView && (
          <div className="space-y-6 animate-fade-in">
            <h1 className="text-2xl font-bold text-gray-800">Manage Proposals</h1>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Funding</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {proposals.map((p) => (
                    <tr key={p._id} className="hover:bg-gray-50 items-center">
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">{p.title.en}</div>
                        <div className="text-xs text-gray-500">{p.category}</div>
                      </td>
                      <td className="px-6 py-4">
                        <button onClick={() => toggleStatus(p._id)} className={`hover:cursor-pointer px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${p.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                          {p.status}
                        </button>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {p.crowdfunding?.enabled ? `₹${p.crowdfunding.raisedAmount.toLocaleString()}` : '-'}
                      </td>
                      <td className="px-6 py-4 flex mt-2 gap-2">
                        <button onClick={() => handleEditClick(p)} className="text-blue-600 hover:text-blue-900 hover:cursor-pointer" title="Edit"><Edit size={18} /></button>
                        <button onClick={() => handleAnalyticsClick(p)} className="text-purple-600 hover:text-purple-900 hover:cursor-pointer" title="Analytics"><BarChart2 size={18} /></button>
                        <button onClick={() => handleDelete(p._id)} className="text-red-600 hover:text-red-900 hover:cursor-pointer" title="Delete"><Trash2 size={18} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        {activeTab === 'manage' && analyticsView && (
          <div className="space-y-6 animate-fade-in">
            <button onClick={() => setAnalyticsView(null)} className="hover:cursor-pointer flex items-center text-gray-500 hover:text-blue-600 mb-4">
              <ArrowLeft size={18} className="mr-1" /> Back to List
            </button>
            <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">{analyticsView.title.en}</h2>
              <p className="text-gray-500 mb-6">Deep Dive Analytics & Moderation</p>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1 border rounded-lg p-4">
                  <h3 className="font-bold text-gray-700 mb-4">Public Sentiment</h3>
                  {analyticsData ? (
                    <div className="h-48">
                      <ResponsiveContainer>
                        <PieChart>
                          <Pie
                            data={analyticsData.sentimentStats.length > 0 ? analyticsData.sentimentStats : [{ _id: 'No Data', count: 1 }]}
                            dataKey="count" nameKey="_id" cx="50%" cy="50%" outerRadius={60}
                          >
                            {analyticsData.sentimentStats.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry._id === 'positive' ? '#10B981' : entry._id === 'negative' ? '#EF4444' : '#9CA3AF'} />
                            ))}
                          </Pie>
                          <RechartsTooltip />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  ) : <Loader2 className="animate-spin mx-auto" />}
                </div>
                <div className="lg:col-span-2 border rounded-lg p-4 bg-gray-50">
                  <h3 className="font-bold text-gray-700 mb-4">Recent Comments</h3>
                  <div className="max-h-64 overflow-y-auto space-y-3">
                    {analyticsData?.recentComments.length === 0 && <p className="text-sm text-gray-400">No comments yet.</p>}
                    {analyticsData?.recentComments.map(c => (
                      <div key={c._id} className="bg-white p-3 rounded shadow-sm text-sm flex justify-between items-start">
                        <div>
                          <span className="font-bold text-gray-900">{c.user.name}</span>
                          <span className={`ml-2 text-[10px] px-2 rounded-full ${c.sentimentLabel === 'positive' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{c.sentimentLabel}</span>
                          <p className="text-gray-600 mt-1">{c.text}</p>
                        </div>
                        <button className="text-red-400 hover:text-red-600 text-xs">Delete</button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        {activeTab === 'create' && (
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-xl shadow-md p-8">
              <h1 className="text-2xl font-bold mb-6 text-gray-800 border-b pb-4">
                Admin Dashboard: Create Proposal
              </h1>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="bg-blue-50 p-6 rounded-lg relative">
                  <h3 className="text-sm font-bold text-blue-800 uppercase mb-3">1. English Content</h3>
                  <div className="space-y-4">
                    <input
                      type="text"
                      placeholder="Title (English)"
                      className="w-full p-2 border border-blue-200 rounded focus:ring-2 focus:ring-blue-400 outline-none"
                      value={formData.titleEn}
                      onChange={e => setFormData({ ...formData, titleEn: e.target.value })}
                      required
                    />
                    <textarea
                      placeholder="Description (English)"
                      className="w-full p-2 border border-blue-200 rounded h-24 focus:ring-2 focus:ring-blue-400 outline-none"
                      value={formData.descEn}
                      onChange={e => setFormData({ ...formData, descEn: e.target.value })}
                      required
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleAutoTranslate}
                    disabled={isTranslating}
                    className="hover:cursor-pointer absolute top-4 right-4 bg-blue-600 text-white px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1 hover:bg-blue-700 transition shadow-sm"
                  >
                    {isTranslating ? (
                      <>
                        <Loader2 size={14} className="animate-spin" /> Translating...
                      </>
                    ) : (
                      <>
                        <Sparkles size={14} /> Auto-Translate to Hindi
                      </>
                    )}
                  </button>
                </div>

                <div className="bg-orange-50 p-6 rounded-lg">
                  <h3 className="text-sm font-bold text-orange-800 uppercase mb-3">2. Hindi Content (Auto-Filled)</h3>
                  <div className="space-y-4">
                    <input
                      type="text"
                      placeholder="शीर्षक (हिंदी)"
                      className="w-full p-2 border border-orange-200 rounded focus:ring-2 focus:ring-orange-400 outline-none"
                      value={formData.titleHi}
                      onChange={e => setFormData({ ...formData, titleHi: e.target.value })}
                      required
                    />
                    <textarea
                      placeholder="विवरण (हिंदी)"
                      className="w-full p-2 border border-orange-200 rounded h-24 focus:ring-2 focus:ring-orange-400 outline-none"
                      value={formData.descHi}
                      onChange={e => setFormData({ ...formData, descHi: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                    <select
                      className="w-full p-2 border rounded bg-white"
                      value={formData.category}
                      onChange={e => setFormData({ ...formData, category: e.target.value })}
                    >
                      <option>Infrastructure</option>
                      <option>Health</option>
                      <option>Education</option>
                      <option>Environment</option>
                      <option>Tech/IT</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Funding Goal (₹)</label>
                    <input
                      type="number"
                      placeholder="Leave 0 to disable"
                      className="w-full p-2 border rounded"
                      value={formData.fundingTarget}
                      onChange={e => setFormData({ ...formData, fundingTarget: e.target.value })}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className=" hover:cursor-pointer w-full bg-linear-to-r from-blue-800 to-indigo-900 text-white py-3 rounded-lg font-bold hover:bg-green-700 transition shadow-lg"
                >
                  Publish Proposal
                </button>
              </form>
            </div>
          </div>
        )}

      </div>

      {editingProposal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Edit Proposal</h2>
              <button onClick={() => setEditingProposal(null)}><X size={24} /></button>
            </div>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-bold">English Title & Desc</label>
                <input type="text" className="w-full p-2 border rounded" value={editingProposal.titleEn} onChange={e => setEditingProposal({ ...editingProposal, titleEn: e.target.value })} />
                <textarea className="w-full p-2 border rounded h-20" value={editingProposal.descEn} onChange={e => setEditingProposal({ ...editingProposal, descEn: e.target.value })} />
              </div>

              <div className="flex justify-end gap-2 mt-4">
                <button type="button" onClick={() => handleAutoTranslate('edit')} className="text-blue-600 text-sm flex items-center gap-1"><Sparkles size={14} /> Auto-Translate Hindi</button>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold">Hindi Title & Desc</label>
                <input type="text" className="w-full p-2 border rounded" value={editingProposal.titleHi} onChange={e => setEditingProposal({ ...editingProposal, titleHi: e.target.value })} />
                <textarea className="w-full p-2 border rounded h-20" value={editingProposal.descHi} onChange={e => setEditingProposal({ ...editingProposal, descHi: e.target.value })} />
              </div>

              <div>
                <label className="text-sm font-bold">Funding Goal (₹)</label>
                <input type="number" className="w-full p-2 border rounded" value={editingProposal.fundingTarget} onChange={e => setEditingProposal({ ...editingProposal, fundingTarget: e.target.value })} />
              </div>

              <button type="submit" className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700">Save Changes</button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

function NavButton({ active, onClick, icon, label }) {
  return <button onClick={onClick} className={`hover:cursor-pointer w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-all ${active ? 'bg-blue-50 text-blue-700 shadow-sm' : 'text-gray-600 hover:bg-gray-50'}`}>{icon} {label}</button>;
}
function StatCard({ title, value, icon, color }) {
  const c = { blue: "bg-blue-100 text-blue-600", green: "bg-green-100 text-green-600", purple: "bg-purple-100 text-purple-600", orange: "bg-orange-100 text-orange-600" };
  return <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4"><div className={`p-4 rounded-full ${c[color]}`}>{icon}</div><div><p className="text-sm text-gray-500">{title}</p><p className="text-2xl font-bold text-gray-900">{value}</p></div></div>;
}