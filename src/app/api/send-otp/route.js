import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Otp from "@/models/Otp";
import nodemailer from "nodemailer";

export async function POST(req) {
  try {
    await connectDB();
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Delete previous OTPs for this email
    await Otp.deleteMany({ email });
    
    // Save new OTP
    await Otp.create({ email, otp });

    // Configure Nodemailer
    // Note: User will provide EMAIL_USER and EMAIL_PASS in .env
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Your OTP for Windlass Valley Flat Access",
      text: `Your OTP is ${otp}. It expires in 5 minutes.`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
          <h2>Windlass Valley Flat Access</h2>
          <p>You requested access to view a flat.</p>
          <p>Your OTP is: <strong style="font-size: 24px; color: #6b21a8;">${otp}</strong></p>
          <p>This OTP expires in 5 minutes.</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);

    return NextResponse.json({ success: true, message: "OTP sent successfully" });
  } catch (err) {
    console.error("Send OTP Error:", err);
    return NextResponse.json({ error: "Failed to send OTP. Please check email configuration." }, { status: 500 });
  }
}
