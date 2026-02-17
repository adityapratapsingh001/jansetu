import { useState, useEffect } from "react";
import { Search, Filter, MessageSquare, IndianRupee } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import axios from "axios";
import serverURL from '../../config';

const CATEGORIES = ["All", "Infrastructure", "Health", "Education", "Environment", "Tech/IT"];

export default function Home() {
  const { t, i18n } = useTranslation();
  const [activeCategory, setActiveCategory] = useState("All");
  
  const [searchQuery, setSearchQuery] = useState("");
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProposals = async () => {
      try {
        const res = await axios.get(serverURL+"/api/proposals");
        setProposals(res.data);
      } catch (err) {
        console.error("Failed to fetch proposals");
      } finally {
        setLoading(false);
      }
    };
    fetchProposals();
  }, []);

  const filteredProposals = proposals.filter(p => {
    const matchesCategory = activeCategory === "All" || p.category === activeCategory;
    const query = searchQuery.toLowerCase();
    const matchesSearch = 
      p.title.en.toLowerCase().includes(query) || 
      p.title.hi.toLowerCase().includes(query) ||
      p.description.en.toLowerCase().includes(query) ||
      p.description.hi.toLowerCase().includes(query);

    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-gray-50">

      <div className="relative bg-linear-to-r from-blue-800 to-indigo-900 pb-20 pt-10 px-4 overflow-hidden">
        <img
          src="/modi.png"
          alt=""
          className="absolute bottom-0 left-0 h-[95%] w-auto object-contain object-bottom opacity-70 z-0 hidden md:block pointer-events-none"
        />
        <img
          src="/yogi.png"
          alt=""
          className="absolute bottom-0 right-0 h-[90%] w-auto object-contain object-bottom opacity-70 z-0 hidden md:block pointer-events-none"
        />

        <div className="relative z-10 max-w-4xl mx-auto text-center space-y-6">

          <h1 className="text-3xl md:text-4xl font-bold text-white">
            {t('home.hero_title')}
          </h1>
          <p className="text-blue-100 text-lg">
            {t('home.hero_desc')}
          </p>

          <div className="relative max-w-2xl mx-auto mt-6">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('home.search_placeholder')}
              className="bg-white/20 text-white placeholder-blue-200 block w-full pl-11 pr-4 py-4 rounded-full border border-blue-400/30 shadow-lg focus:ring-2 focus:ring-white focus:outline-none backdrop-blur-sm"
            />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-20">
        <div className="bg-white rounded-lg shadow-md p-4 flex flex-wrap gap-2 items-center mb-8">
          <div className="flex items-center gap-2 text-gray-500 mr-4 border-r pr-4">
            <Filter size={18} />
            <span className="font-medium">Filters:</span>
          </div>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`hover:cursor-pointer px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${activeCategory === cat
                ? "bg-blue-600 text-white shadow-sm"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-10">
          {loading ? (
             <div className="col-span-full text-center py-10 text-gray-500">Loading...</div>
          ) : filteredProposals.length === 0 ? (
             <div className="col-span-full text-center py-10 text-gray-500">
               No proposals found matching "{searchQuery}"
             </div>
          ) : (
            filteredProposals.map((item) => (
            <div key={item._id} className="bg-white rounded-xl shadow-sm hover:shadow-md transition border border-gray-100 overflow-hidden flex flex-col">

              <div className="p-6 flex-1">
                <div className="flex justify-between items-start mb-3">
                  <span className="inline-block px-2 py-1 text-xs font-semibold text-blue-700 bg-blue-50 rounded-md">
                    {item.category}
                  </span>
                  <span className="flex items-center gap-1 text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                    {item.status}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {i18n.language === 'hi' ? item.title.hi : item.title.en}
                </h3>
                <p className="text-gray-600 text-sm line-clamp-3">
                  {i18n.language === 'hi' ? item.description.hi : item.description.en}
                </p>
              </div>

              <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-sm text-gray-500">
                <div className="flex gap-4">
                  <span className="flex items-center gap-1 font-medium text-orange-600" title="Funds Raised">
                    <IndianRupee size={16} /> 
                    {item.crowdfunding?.raisedAmount?.toLocaleString() || 0}
                  </span>
                  <span className="flex items-center gap-1" title="Comments">
                    <MessageSquare size={16} /> {item.comments || 0}
                  </span>
                </div>
                <Link to={`/proposal/${item._id}`} className="text-blue-600 font-semibold hover:underline">View Details</Link>
              </div>
            </div>
          )))}
        </div>
      </div>
    </div>
  );
}