"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import {
  FaMapMarkerAlt,
  FaCheckCircle,
  FaTimesCircle,
  FaBed,
  FaBath,
  FaCouch,
  FaUnlockAlt,
  FaUpload,
} from "react-icons/fa";
import toast from "react-hot-toast";
import Image from "next/image";
import Confetti from "react-confetti";
import { useWindowSize } from "react-use";
import SignatureCanvas from "react-signature-canvas";

export default function FlatPage() {
  const params = useParams();
  const router = useRouter();
  const { width, height } = useWindowSize();
  const audioRef = useRef(null);
  const sigCanvas = useRef(null);

  const { id: buildingId, blockId, flatNo } = params || {};

  const [flat, setFlat] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mainImage, setMainImage] = useState("");
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loadingOtp, setLoadingOtp] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [signature, setSignature] = useState(null);
  const [userName, setUserName] = useState("");
  const [userCity, setUserCity] = useState("");

  // Fetch flat details
  useEffect(() => {
    if (!buildingId || !blockId || !flatNo) return setLoading(false);

    const fetchFlat = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/flat/${buildingId}/${blockId}/${flatNo}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to fetch flat");
        setFlat(data.data);
        if (data.data?.images?.length) setMainImage(data.data.images[0]);
      } catch (err) {
        console.error("Error fetching flat:", err);
        toast.error(err.message || "Failed to load flat");
        setFlat(null);
      } finally {
        setLoading(false);
      }
    };

    fetchFlat();
  }, [buildingId, blockId, flatNo]);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!email) return toast.error("Please enter your email");

    setLoadingOtp(true);
    try {
      const res = await fetch("/api/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send OTP");

      setOtpSent(true);
      toast.success("OTP sent to your email!");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoadingOtp(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otp) return toast.error("Please enter OTP");

    setLoadingOtp(true);
    try {
      const res = await fetch("/api/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invalid OTP");

      setIsAuthorized(true);
      toast.success("✅ Access Granted!");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoadingOtp(false);
    }
  };

  const handleBookNow = async () => {
    if (!userName.trim() || !userCity.trim()) {
      toast.error("⚠️ Please enter your Name and City!");
      return;
    }

    let sigData = signature;
    if (sigCanvas.current) {
      sigData = sigCanvas.current.getTrimmedCanvas().toDataURL("image/png");
    }
    if (!sigData) {
      toast.error("✍️ Please provide your signature first!");
      return;
    }

    try {
      const res = await fetch(`/api/flat/${buildingId}/${blockId}/${flatNo}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          buyerName: userName,
          buyerCity: userCity,
          signature: sigData,
        }),
      });

      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Booking failed");

      // Redirect to Razorpay payment link immediately
      window.location.href = "https://rzp.io/rzp/f0Y9LXIq";
    } catch (err) {
      console.error("Booking error:", err);
      toast.error(err.message || "❌ Booking failed. Try again!");
    }
  };

  const handleClosePopup = () => {
    setShowSuccess(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    router.push("/");
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setSignature(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSaveSignature = () => {
    if (sigCanvas.current) {
      setSignature(sigCanvas.current.getTrimmedCanvas().toDataURL("image/png"));
      toast.success("🖊 Signature saved!");
    }
  };

  const formatFlatNo = (num) => num?.toString().padStart(3, "0") || "000";

if (loading) {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-green-50">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
        className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full"
      />
    </div>
  );
}

  if (!flat)
    return (
      <div className="flex items-center justify-center min-h-screen text-gray-600 p-4">
        Flat not found 🚧
      </div>
    );

  return (
    <div className="w-full bg-gray-50 py-8 px-4 sm:px-6 lg:px-8 min-h-screen relative">
      {/* Back Button */}
      <button
        onClick={() => router.back()}
        className="absolute top-6 right-8 flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-blue-400 to-blue-600 text-white font-semibold shadow-md z-50"
      >
        🔙 Back
      </button>

      {/* OTP Overlay */}
      {!isAuthorized && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900/80 backdrop-blur-sm z-50 p-4">
          <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-xl w-full max-w-md text-center">
            <FaUnlockAlt className="text-4xl text-purple-600 mx-auto mb-4 animate-bounce" />
            <h2 className="text-2xl font-bold mb-4 text-gray-900">
              {otpSent ? "Enter OTP" : "Enter Email to View Flat"}
            </h2>

            {!otpSent ? (
              <form onSubmit={handleSendOtp}>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email..."
                  className="w-full px-4 py-2 mb-4 text-black rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  required
                />
                <button
                  disabled={loadingOtp}
                  className="w-full px-4 py-2 bg-gradient-to-r from-purple-500 to-indigo-500 text-white rounded-lg shadow hover:shadow-lg hover:scale-105 transition-all duration-200 disabled:opacity-50"
                >
                  {loadingOtp ? "Sending..." : "Send OTP"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp}>
                <p className="text-sm text-gray-500 mb-4">OTP sent to {email}</p>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="Enter OTP..."
                  className="w-full px-4 py-2 mb-4 text-black rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  required
                />
                <button
                  disabled={loadingOtp}
                  className="w-full px-4 py-2 bg-gradient-to-r from-purple-500 to-indigo-500 text-white rounded-lg shadow hover:shadow-lg hover:scale-105 transition-all duration-200 disabled:opacity-50"
                >
                  {loadingOtp ? "Verifying..." : "Unlock"}
                </button>
                <button
                  type="button"
                  onClick={() => setOtpSent(false)}
                  className="mt-2 text-sm text-purple-600 hover:underline"
                >
                  Change Email
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Flat Content */}
      <div className="max-w-7xl mx-auto bg-white shadow-lg rounded-2xl overflow-hidden flex flex-col lg:flex-row gap-6 lg:gap-8 p-4 sm:p-6">
        {/* LEFT SIDE */}
        <div className="lg:w-1/2 w-full">
          <div className="w-full h-64 sm:h-80 md:h-96 rounded-xl overflow-hidden shadow-inner bg-red-100 border-4 border-blue-500 flex items-center justify-center">
            {flat.images?.[0] ? (
              <Image
                src={mainImage || flat.images[0]}
                alt="Flat Preview"
                width={800}
                height={600}
                className="w-full h-full object-cover object-center"
              />
            ) : (
              <div className="text-gray-500">No Image Available</div>
            )}
          </div>

          {/* Thumbnails */}
          <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 mt-3">
            {flat.images?.slice(0, 5).map((img, idx) => (
              <Image
                key={idx}
                src={img}
                alt={`Thumbnail ${idx}`}
                width={150}
                height={150}
                className={`h-20 w-full object-cover object-center rounded-lg cursor-pointer border-2 transition hover:scale-105 ${
                  mainImage === img ? "border-purple-600 shadow-lg" : "border-transparent"
                }`}
                onClick={() => setMainImage(img)}
              />
            ))}
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div className="lg:w-1/2 w-full flex flex-col justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 mb-1">
              Flat {formatFlatNo(flat.flatNo)}
            </h1>
            <p className="text-gray-500 flex items-center gap-2 mb-4 text-sm sm:text-base">
              <FaMapMarkerAlt className="text-purple-500" /> Kuanwala, NH-72
              Haridwar Road, Dehradun
            </p>

            {/* Status */}
            <div className="mb-4">
              {flat.status === "available" ? (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-green-100 text-green-700 text-sm font-medium">
                  <FaCheckCircle /> AVAILABLE
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-red-100 text-red-700 text-sm font-medium">
                  <FaTimesCircle /> SOLD
                </span>
              )}
            </div>

            {/* Specs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
              <SpecCard icon={<FaBed />} label="Beds" value={flat.bedrooms || 2} />
              <SpecCard icon={<FaBath />} label="Baths" value={flat.bathrooms || 2} />
              <SpecCard icon={<FaCouch />} label="Balcony" value={flat.balcony || 1} />
              <SpecCard label="Furnishing" value={flat.furnishing || "N/A"} />
            </div>

            {/* User Info & Signature */}
            <div className="mb-4">
              <h3 className="font-semibold text-gray-700 mb-2">Your Details</h3>
              <input
                type="text"
                placeholder="Enter your full name"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="w-full px-3 py-2 mb-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
              <input
                type="text"
                placeholder="Enter your city"
                value={userCity}
                onChange={(e) => setUserCity(e.target.value)}
                className="w-full px-3 py-2 mb-4 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              />

              <h3 className="font-semibold text-gray-700 mb-2">Provide Your Signature</h3>
              <label className="flex items-center gap-2 cursor-pointer mb-3">
                <FaUpload className="text-purple-500" />
                <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                <span className="text-sm text-purple-600 underline">Upload Signature File</span>
              </label>
              <div className="border rounded-lg p-3 bg-gray-50">
                <SignatureCanvas ref={sigCanvas} penColor="black" canvasProps={{ className: "w-full h-32 bg-white rounded" }} />
                <div className="flex gap-2 mt-2 flex-wrap">
                  <button onClick={() => sigCanvas.current.clear()} className="px-3 py-1 text-sm bg-gray-200 rounded hover:bg-gray-300">
                    Clear
                  </button>
                  <button onClick={handleSaveSignature} className="px-3 py-1 text-sm bg-purple-500 text-white rounded hover:bg-purple-600">
                    Save Signature
                  </button>
                </div>
              </div>
              {signature && (
                <div className="mt-3">
                  <p className="text-sm text-gray-600 mb-1">✅ Your Signature:</p>
                  <img src={signature} alt="User signature" className="h-16 border rounded shadow" />
                </div>
              )}
            </div>
          </div>

          <button
            onClick={handleBookNow}
            className="mt-4 lg:mt-6 w-full py-3 bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-semibold rounded-lg shadow hover:scale-[1.02] transition"
          >
            Book Now
          </button>
        </div>
      </div>

      {/* Success Popup */}
      {showSuccess && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/80 z-50 overflow-hidden p-4">
          <Confetti width={width} height={height} numberOfPieces={500} recycle={true} gravity={0.3} />
          <div className="relative bg-white p-8 sm:p-10 rounded-2xl shadow-2xl text-center w-full max-w-md animate-fadeIn z-10">
            <h2 className="text-3xl font-bold text-purple-600 mb-4 animate-bounce">🎉 Congratulations 🎉</h2>
            <p className="text-gray-700 text-lg mb-6">
              Welcome {userName} from {userCity}! <br />
              Your sweet home, Flat {formatFlatNo(flat.flatNo)} {blockId && `(Block ${blockId})`} is booked! 🏡
            </p>
            <button onClick={handleClosePopup} className="px-6 py-2 bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-lg shadow hover:scale-105 transition">
              Back
            </button>
          </div>
        </div>
      )}

      <audio ref={audioRef} loop className="hidden">
        <source src="/sound/music.mp3" type="audio/mpeg" />
      </audio>
    </div>
  );
}

function SpecCard({ icon, label, value }) {
  return (
    <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
      {icon && <span className="text-purple-500 text-lg">{icon}</span>}
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="font-semibold text-gray-800">{value}</p>
      </div>
    </div>
  );
}
