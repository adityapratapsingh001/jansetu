import { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { User, CheckCircle, MessageSquare, Heart, CreditCard, Loader2 } from "lucide-react";
import serverURL from "../../config";

export default function Profile() {
  const { user: authUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("comments");
  const fetchProfile = async () => {
    try {
      const res = await axios.get(`${serverURL}/api/user/me`);
      setProfile(res.data);
    } catch (err) {
      console.error("Error fetching profile");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);
  const handleVerifyPayment = async () => {
    if(!confirm("Proceed to payment gateway for ₹1 Verification?")) return;
    try {
      const res = await axios.post(`${serverURL}/api/user/verify-payment`);
      if (res.data.success && res.data.short_url) {
        window.location.href = res.data.short_url;
      } else {
        alert("Failed to initiate payment.");
      }
    } catch (err) {
      alert("Error starting payment flow");
      console.error(err);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;
  if (!profile) return <div className="text-center mt-10">Error loading profile.</div>;

  const { user, comments, donations } = profile;

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 flex flex-col md:flex-row items-center md:items-start gap-6">
          <div className="bg-blue-100 p-6 rounded-full">
            <User size={48} className="text-blue-600" />
          </div>
          
          <div className="flex-1 text-center md:text-left">
            <h1 className="text-2xl font-bold text-gray-900 flex items-center justify-center md:justify-start gap-2">
              {user.name}
              {user.isVerified && <CheckCircle size={20} className="text-green-500 fill-green-100" />}
            </h1>
            <p className="text-gray-500">{user.email}</p>
            <div className="mt-2 text-sm text-gray-400">Joined: {new Date(user.createdAt).toLocaleDateString()}</div>
          </div>

          <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 text-center w-full md:w-auto">
            {user.isVerified ? (
              <div className="text-green-600 font-bold flex items-center gap-2">
                <CheckCircle size={20} /> Verified Citizen
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-sm text-gray-500">Unverified Account</p>
                <button 
                  onClick={handleVerifyPayment}
                  className="hover:cursor-pointer bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 transition flex items-center gap-2 mx-auto"
                >
                  <CreditCard size={16} /> Verify for ₹1
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden min-h-100">
          <div className="flex border-b border-gray-100">
            <button 
              onClick={() => setActiveTab("comments")}
              className={`hover:cursor-pointer flex-1 py-4 text-sm font-bold flex items-center justify-center gap-2 transition ${activeTab === 'comments' ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50/50' : 'text-gray-500 hover:bg-gray-50'}`}
            >
              <MessageSquare size={18} /> My Comments ({comments.length})
            </button>
            <button 
              onClick={() => setActiveTab("donations")}
              className={`hover:cursor-pointer flex-1 py-4 text-sm font-bold flex items-center justify-center gap-2 transition ${activeTab === 'donations' ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50/50' : 'text-gray-500 hover:bg-gray-50'}`}
            >
              <Heart size={18} /> My Donations ({donations.length})
            </button>
          </div>

          <div className="p-6">
            
            {activeTab === 'comments' && (
              <div className="space-y-4">
                {comments.length === 0 && <p className="text-center text-gray-400 py-10">You haven't commented yet.</p>}
                {comments.map((comment) => (
                  <div key={comment._id} className="border-b border-gray-50 last:border-0 pb-4 last:pb-0">
                    <div className="flex justify-between items-start mb-1">
                      <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded">
                        On: {comment.proposal?.title?.en || "Unknown Proposal"}
                      </span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full capitalize ${comment.sentimentLabel==='positive'?'bg-green-100 text-green-700':'bg-red-100 text-red-700'}`}>
                        {comment.sentimentLabel}
                      </span>
                    </div>
                    <p className="text-gray-700 text-sm mt-2">{comment.text}</p>
                    <p className="text-xs text-gray-400 mt-1">{new Date(comment.createdAt).toLocaleDateString()}</p>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'donations' && (
              <div className="space-y-4">
                {donations.length === 0 && <p className="text-center text-gray-400 py-10">No donations yet.</p>}
                {donations.map((donation) => (
                  <div key={donation._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-100">
                    <div>
                      <p className="font-bold text-gray-800">{donation.proposal?.title?.en}</p>
                      <p className="text-xs text-gray-500">Date: {new Date(donation.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-green-600">+ ₹{donation.amount}</p>
                      <p className="text-[10px] text-gray-400">ID: {donation.paymentId || "MOCK"}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
}