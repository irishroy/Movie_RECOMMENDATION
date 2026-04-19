// server/controller/login.js

const model = require('../modules/module');
const nodemailer = require('nodemailer');
const crypto = require('crypto');

// --- Nodemailer Configuration ---
// It reads the credentials from your .env file
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    }
});


// --- Your existing login function (no changes needed) ---
const loginUser = async (req, res) => {
    try {
        const data = {
            email: req.query.email,
            password: req.query.password,
        };

        const foundUser = await model.findOne({ email: data.email });
        
        if (!foundUser) {
            return res.status(401).json({ 
                success: false, 
                message: "User does not exist" 
            });
        } else {
            if (foundUser.password === data.password) {
                return res.status(200).json({ 
                    success: true, 
                    message: "Login successful",
                    user: {
                        username: foundUser.username,
                        email: foundUser.email,
                        id: foundUser._id
                    }
                });
            } else {
                return res.status(400).json({ 
                    success: false, 
                    message: "Password is not matching" 
                });
            }
        }
    } catch (error) {
        console.error('Login error:', error);
        return res.status(500).json({ 
            success: false, 
            message: "Server error" 
        });
    }
};


// --- NEW: Forgot Password Controller ---
const forgotPassword = async (req, res) => {
    const { email } = req.body;

    try {
        const user = await model.findOne({ email });

        if (!user) {
            // Security: Don't reveal that the user does not exist.
            // Still send a success-like message.
            return res.status(200).json({ message: 'If a user with that email exists, a reset link has been sent.' });
        }

        // Generate a secure token
        const token = crypto.randomBytes(32).toString('hex');
        const expiration = Date.now() + 3600000; // Token is valid for 1 hour

        // Save the token and expiration to the user's record in the database
        user.resetPasswordToken = token;
        user.resetPasswordExpires = expiration;
        await user.save();

        // This is the link the user will click in their email
        // It should point to a page on your FRONTEND
        const resetLink = `http://localhost:3000/reset-password?token=${token}`;

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: user.email,
            subject: 'Your Password Reset Link for MovieMood',
            html: `
                <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                    <h2 style="color: #dc2626;">Password Reset Request</h2>
                    <p>You requested a password reset for your MovieMood account.</p>
                    <p>Please click the button below to set a new password. This link will expire in 1 hour.</p>
                    <p style="margin: 25px 0;">
                        <a href="${resetLink}" style="background-color: #dc2626; color: white; padding: 12px 20px; text-decoration: none; border-radius: 8px; font-weight: bold;">Reset Your Password</a>
                    </p>
                    <p>If you did not request this, please ignore this email and your password will remain unchanged.</p>
                    <br>
                    <p>Thanks,</p>
                    <p>The MovieMood Team</p>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);
        res.status(200).json({ message: 'Password reset link has been sent to your email.' });

    } catch (error) {
        console.error('Forgot password error:', error);
        res.status(500).json({ message: 'An error occurred. Could not send the email.' });
    }
};


// Export both functions
module.exports = { loginUser, forgotPassword };