// Firebaseの設定。今は「かなポイント」と同じFirebaseを使います。
// 別のFirebaseに分けたいときは、{ } の中身だけ差しかえてください。
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyD6PCqugpaCeL9tT3TWahX1vtDt1oV7Aa0",
  authDomain: "kanapoint-d3463.firebaseapp.com",
  databaseURL: "https://kanapoint-d3463-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "kanapoint-d3463",
  storageBucket: "kanapoint-d3463.firebasestorage.app",
  messagingSenderId: "647628711549",
  appId: "1:647628711549:web:a355ee386d956807c23314"
};

// データベースの中の保存場所。かなポイントの missions / rewards / log とは別の場所です。
window.SHARE_PATH = "fukuari";
