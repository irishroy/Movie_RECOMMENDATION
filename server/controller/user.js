const model = require('../modules/module');

const registeruser = async (req, res) => {
    try {
        const data = {
            username: req.body.username, // <-- Changed from req.query
            email: req.body.email,
            password: req.body.password,
            c_pass: req.body.c_pass
        };

        if (!data.username || !data.email || !data.password || !data.c_pass) {
            return res.status(400).json({ success: false, message: "All fields are required" });
        }

        if (data.c_pass !== data.password) {
            return res.status(400).json({ success: false, message: "Password and confirm password do not match" });
        }

        const registerUser = new model({
            username: data.username,
            email: data.email,
            password: data.password
        });

        const saveData = await registerUser.save();
        if (saveData) {
            return res.status(200).json({ success: true, message: "User registered successfully" });
        } else {
            return res.status(400).json({ success: false, message: "Could not save user data" });
        }
    } catch (err) {
        console.error(err);
        return res.status(500).json({ success: false, message: "Server error" });
    }
};

module.exports = { registeruser };
