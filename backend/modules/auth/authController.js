const User = require('../../models/User');
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'niramaya_super_secret_key_2026';

// Register patient, doctor, or admin
const signup = async (req, res) => {
    const {
        fullName, dateOfBirth, phoneNo, address, gender, role,
        email, password, adminUniqueId, experience, specialization, doctorIdNo, profileImage
    } = req.body;

    try {
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({ msg: 'Valid email is required' });
        }
        if (!password || password.length < 6) {
            return res.status(400).json({ msg: 'Password must be at least 6 characters' });
        }
        if (!phoneNo || phoneNo.length < 10) {
            return res.status(400).json({ msg: 'Valid phone number is required' });
        }

        let user = await User.findOne({ email });
        if (user) return res.status(400).json({ msg: "User already exists" });

        const newUser = new User({
            fullName,
            dateOfBirth,
            phoneNo,
            address,
            gender,
            role,
            email,
            password,
            profileImage: req.file?.path || profileImage || ''
        });

        if (role === 'Admin') {
            newUser.adminUniqueId = adminUniqueId;
        }
        if (role === 'Doctor') {
            newUser.experience = experience;
            newUser.specialization = specialization;
            newUser.doctorIdNo = doctorIdNo;
            newUser.isApproved = false; // Must be approved by Admin
        }

        await newUser.save();
        const token = jwt.sign({ id: newUser._id, role: newUser.role }, JWT_SECRET, { expiresIn: '7d' });
        res.status(201).json({ token });
    } catch (err) {
        console.error("Signup error:", err.message);
        res.status(500).json({ msg: "Server error" });
    }
};

// Login user, returns JWT
const login = async (req, res) => {
    const { email, password, role, adminUniqueId } = req.body;

    try {
        let user = await User.findOne({ email });
        if (!user) return res.status(400).json({ msg: "Invalid credentials" });

        let isMatch = await user.matchPassword(password);
        if (!isMatch) return res.status(400).json({ msg: "Invalid credentials" });

        if (role && user.role !== role) {
            return res.status(403).json({ msg: "Access denied for this role" });
        }

        // Validate admin unique ID
        if (user.role === 'Admin') {
            if (adminUniqueId && user.adminUniqueId !== adminUniqueId) {
                return res.status(400).json({ msg: "Invalid Admin Unique ID" });
            }
        }

        // Validate Doctor approval
        if (user.role === 'Doctor') {
            if (!user.isApproved) {
                return res.status(403).json({ msg: "Your account is pending admin approval" });
            }
        }

        const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
        res.json({ token });
    } catch (err) {
        console.error("Login error:", err.message);
        res.status(500).json({ msg: "Server error" });
    }
};

// Get logged-in user profile
const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        if (!user) return res.status(404).json({ msg: 'User not found' });
        res.json(user);
    } catch (err) {
        console.error("Profile error:", err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};

// Upload profile image
const uploadImage = (req, res) => {
    if (!req.file) {
        return res.status(400).json({ msg: 'No image uploaded' });
    }
    res.json({ imageUrl: req.file.path });
};

// Save IPFS hash for health card
const updateHashUrl = async (req, res) => {
    const { hashurl } = req.body;
    const { uniqueId } = req.params;

    try {
        const user = await User.findOne({ uniqueId });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        user.hashurl = hashurl;
        await user.save();
        res.status(200).json({
            message: 'Hash URL updated successfully',
            hashurl: user.hashurl,
        });
    } catch (err) {
        console.error('Error updating hashurl:', err);
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

// Get all doctors (approved or pending)
const getDoctorsList = async (req, res) => {
    try {
        const doctors = await User.find({ role: 'Doctor', isApproved: true });
        res.json(doctors || []);
    } catch (err) {
        console.error("Error fetching doctors:", err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};

const getAllDoctorsForAdmin = async (req, res) => {
    if (req.user.role !== 'Admin') {
        return res.status(403).json({ msg: "Access denied." });
    }

    try {
        const doctors = await User.find({ role: 'Doctor' });
        res.json(doctors || []);
    } catch (err) {
        console.error("Error fetching admin doctors:", err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};

// Update logged-in user profile
const updateProfile = async (req, res) => {
    try {
        const { fullName, phoneNo, address, gender, dateOfBirth, experience, specialization, doctorId, profileImage, about } = req.body;
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ msg: 'User not found' });

        if (fullName) user.fullName = fullName;
        if (phoneNo) user.phoneNo = phoneNo;
        if (address) user.address = address;
        if (gender) user.gender = gender;
        if (dateOfBirth) user.dateOfBirth = dateOfBirth;
        if (profileImage !== undefined) user.profileImage = profileImage;

        if (user.role === 'Doctor') {
            if (experience) user.experience = experience;
            if (specialization) user.specialization = specialization;
            if (doctorId) user.doctorIdNo = doctorId;
            if (about !== undefined) user.about = about;
        }

        await user.save();
        res.json(user);
    } catch (err) {
        console.error("Update profile error:", err.message);
        res.status(500).json({ msg: 'Server error' });
    }
};

module.exports = {
    signup,
    login,
    getProfile,
    uploadImage,
    updateHashUrl,
    getDoctorsList,
    getAllDoctorsForAdmin,
    updateProfile
};
