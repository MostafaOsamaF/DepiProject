import axios from 'axios';

const API_BASE = '/api';

export const api = {
  // Student session
  createOrGetStudent: async (studentId = null) => {
    const res = await axios.post(`${API_BASE}/students`, { studentId });
    return res.data;
  },

  getStudentById: async (studentId) => {
    const res = await axios.get(`${API_BASE}/students/${studentId}`);
    return res.data;
  },

  updateStudentProfile: async (studentId, profileData) => {
    const res = await axios.patch(`${API_BASE}/students/${studentId}`, profileData);
    return res.data;
  },

  // AI Chat
  sendChatMessage: async (studentId, message) => {
    const res = await axios.post(`${API_BASE}/ai/chat`, { studentId, message });
    return res.data;
  },

  getConversationHistory: async (studentId) => {
    const res = await axios.get(`${API_BASE}/ai/conversations/${studentId}`);
    return res.data;
  },

  // Activities & Schedule
  getRecommendedActivities: async (studentId) => {
    const res = await axios.get(`${API_BASE}/activities/recommended/${studentId}`);
    return res.data;
  },

  // Challenges
  getRandomChallenge: async (studentId) => {
    const res = await axios.get(`${API_BASE}/challenges/random?studentId=${studentId || ''}`);
    return res.data;
  },

  completeChallenge: async (challengeId, studentId) => {
    const res = await axios.post(`${API_BASE}/challenges/${challengeId}/complete`, { studentId });
    return res.data;
  },

  // People Matching
  getStudentMatches: async (studentId) => {
    const res = await axios.get(`${API_BASE}/students/${studentId}/matches`);
    return res.data;
  },

  // Career Explorer
  generateCareerQuestions: async (studentId) => {
    const res = await axios.get(`${API_BASE}/career/questions?studentId=${studentId}`);
    return res.data;
  },

  exploreCareer: async (studentId, answers, questions) => {
    const res = await axios.post(`${API_BASE}/career/explore`, { studentId, answers, questions });
    return res.data;
  },

  // Organizing Committee Recruitment & Feedback
  applyForOrganizing: async (studentId, phone, reason) => {
    const res = await axios.post(`${API_BASE}/organizing/recruitment`, { studentId, phone, reason });
    return res.data;
  },

  submitFeedback: async (studentId, feedbackList) => {
    const res = await axios.post(`${API_BASE}/organizing/feedback`, { studentId, feedbackList });
    return res.data;
  }
};
