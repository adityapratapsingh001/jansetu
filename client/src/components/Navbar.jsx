import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { LogOut, User, Globe } from "lucide-react";
import { useTranslation } from "react-i18next";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { t, i18n } = useTranslation();

  const toggleLanguage = () => {
    const newLang = i18n.language === "en" ? "hi" : "en";
    i18n.changeLanguage(newLang);
  };

  return (
    <nav className="fixed top-0 w-full z-50 bg-linear-to-r from-blue-800 to-indigo-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          <Link to="/" className="flex items-center gap-2">
            <span className="text-2xl font-bold tracking-wide">{t('navbar.title')}</span>
          </Link>

          <div className="flex items-center gap-4">

            <button
              onClick={toggleLanguage}
              className="flex hover:cursor-pointer items-center gap-1 text-sm hover:text-blue-200 hover:bg-white/30 transition-colors bg-white/10 px-3 py-1 rounded-full"
            >
              <Globe size={16} />
              <span>{i18n.language === "en" ?  "हिंदी" : "English"}</span>
            </button>

            {user ? (
              <div className="flex items-center gap-2">
                {user.role === 'admin' && (
                  <Link to="/admin" className="text-white text-sm bg-white/10 px-4 py-1 rounded-full hover:bg-white/30 transition-colors">
                    Administrator
                  </Link>
                )}
                {user.role != 'admin' && (
                  <Link to="/profile" className="text-white text-sm bg-white/10 px-4 py-1 rounded-full hover:bg-white/30 transition-colors">
                    {user.name}
                  </Link>
                )}
                <span className="hidden md:block"></span>
                <button className="flex items-center text-sm gap-2 hover:cursor-pointer bg-white/10 hover:bg-white/30 transition-colors py-1 px-4 rounded-full" onClick={logout} title={t('navbar.logout')}>
                  <LogOut size={18} /> Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-5">
                <Link to="/login" className="hover:text-blue-200 font-medium text-sm">
                  {t('navbar.login')}
                </Link>
                <Link to="/register" className="bg-white text-blue-900 px-4 py-1.5 rounded-md text-sm font-bold">
                  {t('navbar.signup')}
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}