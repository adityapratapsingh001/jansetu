import { useState, useEffect, useMemo } from "react";
import { useParams, Link, useNavigate } from "react-router-dom"; 
import { ArrowLeft, Send, User, Coins, Loader2, BarChart2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTranslation } from "react-i18next";
import axios from "axios";
import serverURL from "../../config";

export default function ProposalDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [proposal, setProposal] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [donationAmount, setDonationAmount] = useState(100);
  const [donating, setDonating] = useState(false);
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [propRes, commentRes] = await Promise.all([
          axios.get(serverURL+`/api/proposals/${id}`),
          axios.get(serverURL+`/api/comments/${id}`)
        ]);

        setProposal(propRes.data);
        setComments(commentRes.data);
      } catch (err) {
        console.error("Error fetching details", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);
  const sentimentStats = useMemo(() => {
    const total = comments.length;
    if (total === 0) return { pos: 0, neg: 0, neu: 0, posPct: 0, negPct: 0, neuPct: 0 };
    const pos = comments.filter(c => c.sentimentLabel === 'positive').length;
    const neg = comments.filter(c => c.sentimentLabel === 'negative').length;
    const neu = total - pos - neg;
    return {
      pos, neg, neu,
      posPct: Math.round((pos / total) * 100),
      negPct: Math.round((neg / total) * 100),
      neuPct: Math.round((neu / total) * 100)
    };
  }, [comments]);
  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setSubmitting(true);
    try {
      const res = await axios.post(serverURL+"/api/comments", {
        text: commentText,
        proposalId: id
      });
      setComments([res.data, ...comments]);
      setCommentText("");
    } catch (err) {
      alert("Failed to post comment");
    } finally {
      setSubmitting(false);
    }
  };
  const handleDonate = async () => {
    if (!user) { navigate("/login"); return; }
    const maxDonation = proposal.crowdfunding.targetAmount * 0.10;
    if (donationAmount > maxDonation) {
      alert(`Max allowed: ₹${maxDonation.toLocaleString()}`);
      return;
    }
    if(!confirm(`Proceed to payment gateway for ₹${donationAmount}?`)) return;
    setDonating(true);
    try {
      const res = await axios.post(`${serverURL}/api/user/donate`, {
        amount: Number(donationAmount),
        proposalId: id
      });
      if (res.data.success && res.data.short_url) {
        window.location.href = res.data.short_url;
      } else {
        alert("Failed to initiate payment flow.");
      }
    } catch (err) {
      alert("Payment Error");
      console.error(err);
      setDonating(false);
    }
  };
  if (loading) return <div className="p-10 text-center">Loading Proposal...</div>;
  if (!proposal) return <div className="p-10 text-center">Proposal not found.</div>;
  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <Link to="/" className="inline-flex items-center text-gray-600 hover:text-blue-600 transition">
            <ArrowLeft size={18} className="mr-2" />
            {t('proposal.back')}
          </Link>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 mt-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
            <span className="inline-block px-3 py-1 text-sm font-semibold text-blue-700 bg-blue-50 rounded-full mb-4">
              {proposal.category}
            </span>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              {i18n.language === 'hi' ? proposal.title.hi : proposal.title.en}
            </h1>
            <p className="text-gray-600 text-lg leading-relaxed whitespace-pre-wrap">
              {i18n.language === 'hi' ? proposal.description.hi : proposal.description.en}
            </p>
          </div>
          {proposal.crowdfunding?.enabled && (
            <div className="bg-linear-to-r from-blue-50 to-indigo-50 p-8 rounded-xl border border-blue-100">
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-blue-600 p-2 rounded-full text-white">
                   <Coins size={24} />
                </div>
                <h3 className="text-xl font-bold text-blue-900">Community Funding</h3>
              </div>
              <div className="flex justify-between text-sm font-medium text-gray-600 mb-2">
                <span>{t('proposal.raised')} ₹{proposal.crowdfunding.raisedAmount?.toLocaleString() || 0}</span>
                <span>{t('proposal.goal')} ₹{proposal.crowdfunding.targetAmount?.toLocaleString()}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3 mb-6">
                <div 
                  className="bg-blue-600 h-3 rounded-full transition-all duration-1000" 
                  style={{ width: `${Math.min((proposal.crowdfunding.raisedAmount / proposal.crowdfunding.targetAmount) * 100, 100)}%` }}
                ></div>
              </div>
              <div className="bg-white p-4 rounded-lg border border-blue-100 shadow-sm">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Amount to Donate (₹)
                </label>
                <div className="flex gap-3">
                  <input 
                    type="number" 
                    value={donationAmount}
                    onChange={(e) => setDonationAmount(e.target.value)}
                    className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="Enter amount"
                    min="1"
                  />
                  <button 
                    onClick={handleDonate}
                    disabled={donating}
                    className={`whitespace-nowrap px-6 py-2 rounded-lg font-semibold transition shadow-md flex items-center gap-2 ${
                      user 
                        ? "bg-blue-600 text-white hover:bg-blue-700" 
                        : "bg-gray-800 text-white hover:bg-gray-900"
                    }`}
                  >
                    {donating && <Loader2 size={16} className="animate-spin" />}
                    {user ? "Donate Now" : "Login to Donate"}
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  *Max allowed: ₹{(proposal.crowdfunding.targetAmount * 0.10).toLocaleString()} (10% of goal)
                </p>
              </div>

            </div>
          )}
        </div>
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 h-162.5 flex flex-col"> {/* Increased Height slightly */}
            <div className="p-6 border-b border-gray-100 bg-gray-200 rounded-t-xl ">
              <h3 className="font-bold text-gray-900 text-lg flex justify-between items-center">
                <span>{t('proposal.comments')} ({comments.length})</span>
                <BarChart2 size={18} className="text-gray-400"/>
              </h3>
            </div>
            {comments.length > 0 && (
              <div className="px-6 py-4 bg-gray-200 border-b border-gray-100">
                <h4 className="text-xs font-bold text-gray-500 uppercase mb-3">Overall Public Sentiment</h4>
                <div className="w-full h-2 rounded-full flex overflow-hidden mb-3">
                  <div className="bg-green-500 h-full" style={{ width: `${sentimentStats.posPct}%` }}></div>
                  <div className="bg-gray-300 h-full" style={{ width: `${sentimentStats.neuPct}%` }}></div>
                  <div className="bg-red-500 h-full" style={{ width: `${sentimentStats.negPct}%` }}></div>
                </div>
                <div className="flex justify-between text-xs font-medium">
                  <div className="flex items-center gap-1.5 text-green-700">
                    <span className="w-2 h-2 rounded-full bg-green-500"></span>
                    Positive: {sentimentStats.pos} ({sentimentStats.posPct}%)
                  </div>
                  <div className="flex items-center gap-1.5 text-gray-600">
                    <span className="w-2 h-2 rounded-full bg-gray-300"></span>
                    Neutral: {sentimentStats.neu} ({sentimentStats.neuPct}%)
                  </div>
                  <div className="flex items-center gap-1.5 text-red-600">
                    <span className="w-2 h-2 rounded-full bg-red-500"></span>
                    Negative: {sentimentStats.neg} ({sentimentStats.negPct}%)
                  </div>
                </div>
              </div>
            )}
            <div className="flex-1 p-6 space-y-4 overflow-y-auto">
              {comments.length === 0 && (
                <p className="text-gray-400 text-center text-sm">No comments yet. Be the first!</p>
              )}
              {comments.map((c) => (
                <div key={c._id} className="flex gap-3">
                  <div className="bg-gray-100 p-2 rounded-full h-fit shrink-0">
                    <User size={16} className="text-gray-500" />
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg rounded-tl-none text-sm w-full">
                    <div className="flex justify-between items-start mb-1">
                      <div className="flex items-center gap-1">
                         <span className="font-semibold text-gray-900">{c.user?.name || "Anonymous"}</span>
                         {c.user?.isVerified && <span className="text-[10px] bg-blue-100 text-blue-700 px-1 rounded">✔</span>}
                      </div>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full capitalize border ${
                        c.sentimentLabel === 'positive' ? 'bg-green-50 text-green-700 border-green-100' : 
                        c.sentimentLabel === 'negative' ? 'bg-red-50 text-red-700 border-red-100' :
                        'bg-gray-100 text-gray-600 border-gray-200'
                      }`}>
                        {c.sentimentLabel || 'neutral'}
                      </span>
                    </div>
                    <p className="text-gray-600 wrap-break-word">{c.text}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-4 border-t border-gray-100 bg-gray-50 rounded-b-xl">
              {user ? (
                <form onSubmit={handleCommentSubmit} className="relative">
                  <input
                    type="text"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder={t('proposal.write_comment')}
                    disabled={submitting}
                    className="w-full pl-4 pr-12 py-3 rounded-full border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:outline-none disabled:bg-gray-100"
                  />
                  <button 
                    type="submit"
                    disabled={submitting}
                    className="absolute right-2 top-2 bg-blue-600 text-white p-1.5 rounded-full hover:bg-blue-700 transition disabled:opacity-50"
                  >
                    {submitting ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                  </button>
                </form>
              ) : (
                <div className="text-center py-2">
                  <Link to="/login" className="text-blue-600 font-medium hover:underline text-sm">
                    {t('proposal.login_to_comment')}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}