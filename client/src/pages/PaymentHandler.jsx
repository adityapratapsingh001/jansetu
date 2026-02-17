import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { Loader2, CheckCircle, XCircle } from "lucide-react";
import serverURL from "../../config";

export default function PaymentHandler() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState("verifying");

  useEffect(() => {
    const verifyOrder = async () => {
      const oid = searchParams.get("oid");
      if (!oid) {
        setStatus("error");
        return;
      }
      try {
        const res = await axios.post(`${serverURL}/api/user/payment-success`, { oid });
        if (res.data.success) {
          setStatus("success");
          setTimeout(() => {
            if (res.data.type === "verification") {
              navigate("/profile"); 
            } else {
              navigate(`/proposal/${res.data.proposalId}`);
            }
          }, 2000);
        } else {
          setStatus("error");
        }
      } catch (err) {
        console.error("Verification Error", err);
        setStatus("error");
      }
    };

    verifyOrder();
  }, [searchParams, navigate]);
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4">
      <div className="bg-white p-8 rounded-2xl shadow-lg max-w-md w-full text-center">
        {status === "verifying" && (
          <>
            <Loader2 className="animate-spin h-12 w-12 text-blue-600 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-800">Verifying Payment...</h2>
            <p className="text-gray-500 mt-2">Please do not close this window.</p>
          </>
        )}
        {status === "success" && (
          <>
            <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-800">Payment Successful!</h2>
            <p className="text-gray-500 mt-2">Redirecting you back to the proposal...</p>
          </>
        )}
        {status === "error" && (
          <>
            <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-800">Verification Failed</h2>
            <p className="text-gray-500 mt-2">We couldn't verify your payment. Please contact support if money was deducted.</p>
            <button
              onClick={() => navigate('/')}
              className="mt-6 bg-gray-800 text-white px-4 py-2 rounded-lg"
            >
              Go Home
            </button>
          </>
        )}

      </div>
    </div>
  );
}