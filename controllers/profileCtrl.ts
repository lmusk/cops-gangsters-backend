const imgUpload = require('../middleware/imgUpload')

const Profile = require('../models/Profile');
const User = require('../models/User');
const Post = require('../models/Post');

exports.updateAvatar = async (req, res) => {
  const email = req.user;
  imgUpload(req, res, async err => {
    if (err) return res.status(500).json({ msg: 'Inverval Server Error.' });
    if (req.file) {
      await User.findOneAndUpdate({ email: email }, { avatar: 'defaultAvatar' })
      res.send('ok')
    } else return res.satus(500).json('Interval Server Error.')
  })
}

