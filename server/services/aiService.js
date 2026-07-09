// Pool of mock AI analysis configurations for realistic mock responses
const AI_SCENARIOS = {
  pothole: {
    category: 'Pothole',
    title: 'Hazardous Pothole on Main Carriage Way',
    description: 'A large, deep pothole has formed in the middle of the street. It is causing vehicles to swerve suddenly, posing an active hazard to two-wheeler riders and traffic flow, especially during poor visibility.',
    severity: 'High'
  },
  light: {
    category: 'Broken Street Light',
    title: 'Non-functional Streetlights Creating Dark Spots',
    description: 'Multiple streetlights in this sector are inactive, leaving the entire stretch in complete darkness. This increases safety risks for pedestrians and encourages anti-social activities in the evening.',
    severity: 'Medium'
  },
  garbage: {
    category: 'Garbage Accumulation',
    title: 'Overflowing Public Waste Bin & Littering',
    description: 'Garbage has not been cleared for several days, leading to an overflow onto the main road. The area has become a breeding ground for pests, causing a strong foul odor and severe health hazards for nearby shops.',
    severity: 'High'
  },
  water: {
    category: 'Water Leakage',
    title: 'Underground Pipeline Leakage Causing Water Wastage',
    description: 'A major leak in the clean drinking water pipeline is causing water to bubble up through the road surface, creating a local pool and wasting municipal resources while lowering supply pressure.',
    severity: 'Medium'
  },
  infrastructure: {
    category: 'Damaged Infrastructure',
    title: 'Broken Concrete Pavement & Open Manhole Cover',
    description: 'The concrete tiles on the public footpath have collapsed, exposing an open drainage duct. This is highly dangerous for senior citizens and kids walking in the area. Needs immediate replacement.',
    severity: 'High'
  }
};

export class AIService {
  static analyzeImage(fileName = '', imageBase64 = '') {
    const nameLower = fileName.toLowerCase();
    
    // Check filename matches
    if (nameLower.includes('pothole') || nameLower.includes('road') || nameLower.includes('hole')) {
      return { ...AI_SCENARIOS.pothole };
    }
    if (nameLower.includes('light') || nameLower.includes('street') || nameLower.includes('bulb') || nameLower.includes('lamp')) {
      return { ...AI_SCENARIOS.light };
    }
    if (nameLower.includes('garbage') || nameLower.includes('trash') || nameLower.includes('dump') || nameLower.includes('waste')) {
      return { ...AI_SCENARIOS.garbage };
    }
    if (nameLower.includes('water') || nameLower.includes('leak') || nameLower.includes('pipe') || nameLower.includes('flood')) {
      return { ...AI_SCENARIOS.water };
    }
    if (nameLower.includes('infra') || nameLower.includes('path') || nameLower.includes('manhole') || nameLower.includes('wall')) {
      return { ...AI_SCENARIOS.infrastructure };
    }

    // fallback to a random selection based on image length or math seed
    const keys = Object.keys(AI_SCENARIOS);
    const index = Math.floor(Math.random() * keys.length);
    const selectedKey = keys[index];
    
    return { ...AI_SCENARIOS[selectedKey] };
  }
}
