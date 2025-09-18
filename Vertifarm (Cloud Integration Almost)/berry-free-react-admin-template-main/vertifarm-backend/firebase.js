const admin = require('firebase-admin');
const path = require('path');
const serviceAccount = require(path.resolve(__dirname, 'vertifarm-rvce-firebase.json'));

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: "https://vertifarm.firebaseio.com"
  });
}

const db = admin.firestore();
module.exports = { db, admin }; 