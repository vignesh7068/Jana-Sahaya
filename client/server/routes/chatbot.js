const express = require('express');
const router = express.Router();
const { readData } = require('../data/dbHelper');

router.post('/query', (req, res) => {
  try {
    const { query } = req.body;
    if (!query || typeof query !== 'string') {
      return res.status(400).json({ success: false, message: 'Query string is required.' });
    }

    const q = query.toLowerCase().trim();
    const schemes = readData('schemes.json');

    // Extract state
    let detectedState = null;
    if (q.includes('karnataka') || q.includes('kannada') || q.includes('bengaluru') || q.includes('bangalore')) detectedState = 'Karnataka';
    else if (q.includes('kerala') || q.includes('malayalam') || q.includes('cochin') || q.includes('trivandrum')) detectedState = 'Kerala';
    else if (q.includes('tamil nadu') || q.includes('tamilnadu') || q.includes('tamil') || q.includes('chennai')) detectedState = 'Tamil Nadu';
    else if (q.includes('andhra') || q.includes('ap ') || q.includes('amaravati') || q.includes('telugu')) detectedState = 'Andhra Pradesh';
    else if (q.includes('telangana') || q.includes('hyderabad') || q.includes('tg ')) detectedState = 'Telangana';
    else if (q.includes('central') || q.includes('india') || q.includes('national') || q.includes('modi') || q.includes('pm ')) detectedState = 'Central';

    // Extract category / target keywords
    const isStudent = q.includes('student') || q.includes('college') || q.includes('school') || q.includes('scholarship') || q.includes('degree') || q.includes('study');
    const isFarmer = q.includes('farmer') || q.includes('agriculture') || q.includes('crop') || q.includes('rythu') || q.includes('raitha') || q.includes('uzhavar');
    const isWomen = q.includes('women') || q.includes('woman') || q.includes('mother') || q.includes('girl') || q.includes('mahila') || q.includes('widow') || q.includes('marriage');
    const isHealth = q.includes('health') || q.includes('hospital') || q.includes('medical') || q.includes('treatment') || q.includes('ayushman') || q.includes('aarogyasri') || q.includes('karunya');
    const isHousing = q.includes('house') || q.includes('housing') || q.includes('home') || q.includes('awas') || q.includes('life mission');
    const isSenior = q.includes('senior') || q.includes('old age') || q.includes('elderly') || q.includes('pension');
    const isEmployment = q.includes('unemployed') || q.includes('employment') || q.includes('job') || q.includes('skill') || q.includes('yuva nidhi') || q.includes('loan') || q.includes('vendor') || q.includes('business');
    const isDocumentQuery = q.includes('document') || q.includes('certificate') || q.includes('papers') || q.includes('aadhaar') || q.includes('proof');

    // First, check if asking about a specific scheme by name
    const specificScheme = schemes.find(s =>
      q.includes(s.name.toLowerCase()) ||
      (s.nativeName && q.includes(s.nativeName.toLowerCase())) ||
      q.includes(s.id.toLowerCase())
    );

    if (specificScheme) {
      if (isDocumentQuery) {
        return res.json({
          success: true,
          answer: `Here are the official required documents for **${specificScheme.name}** (${specificScheme.state}):`,
          schemes: [specificScheme],
          documentList: specificScheme.requiredDocuments,
          procedure: specificScheme.applicationProcedure,
          officialLink: specificScheme.officialWebsite
        });
      }

      return res.json({
        success: true,
        answer: `**${specificScheme.name}** is offered by the **${specificScheme.department}** (${specificScheme.state}).\n\n**Benefits:** ${specificScheme.benefits.amount}\n\n**Key Eligibility:** ${specificScheme.eligibility.criteriaList.join('; ')}.`,
        schemes: [specificScheme],
        officialLink: specificScheme.officialWebsite
      });
    }

    // Filter matching schemes
    let matches = schemes.filter(s => {
      let stateMatches = true;
      if (detectedState) {
        stateMatches = s.state.toLowerCase() === detectedState.toLowerCase() || s.state === 'Central';
      }

      let categoryMatches = true;
      if (isStudent) categoryMatches = s.category === 'Education' || (s.eligibility.occupations && s.eligibility.occupations.includes('student'));
      else if (isFarmer) categoryMatches = s.category === 'Agriculture' || (s.eligibility.occupations && s.eligibility.occupations.includes('farmer'));
      else if (isWomen) categoryMatches = s.category === 'Women Empowerment' || s.eligibility.gender === 'Female';
      else if (isHealth) categoryMatches = s.category === 'Healthcare';
      else if (isHousing) categoryMatches = s.category === 'Housing';
      else if (isSenior) categoryMatches = s.category === 'Social Welfare' || (s.eligibility.minAge >= 50);
      else if (isEmployment) categoryMatches = s.category === 'Employment';

      return stateMatches && categoryMatches;
    });

    // If too specific or empty, fallback to keyword search
    if (matches.length === 0) {
      matches = schemes.filter(s =>
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        (s.tags && s.tags.some(t => q.includes(t)))
      );
    }

    if (matches.length > 0) {
      const topMatches = matches.slice(0, 4);
      let reply = `Found **${matches.length} scheme(s)** matching your request`;
      if (detectedState) reply += ` in **${detectedState}**`;
      reply += `. Here are the most relevant welfare schemes:`;

      return res.json({
        success: true,
        answer: reply,
        schemes: topMatches,
        suggestions: [
          `What documents are needed for ${topMatches[0].name}?`,
          `How do I apply for ${topMatches[0].name}?`,
          detectedState ? `Show farmer schemes in ${detectedState}` : `Show student schemes in Karnataka`
        ]
      });
    }

    // Fallback if not found
    return res.json({
      success: true,
      answer: `I could not find a verified scheme directly matching "${query}" in our local South Indian database. Government criteria change periodically, so please visit the official state portal or central schemes portal directly:`,
      schemes: [],
      officialLink: "https://www.myscheme.gov.in",
      suggestions: [
        "What schemes are available for students in Karnataka?",
        "What benefits are available for farmers in Telangana?",
        "Which schemes support women in Tamil Nadu?",
        "Tell me about Ayushman Bharat health insurance"
      ]
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
