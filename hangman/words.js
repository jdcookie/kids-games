const WORDS = {
    // Baby Mode: 3-5 letters
    baby: [
        // Animals
        'cat', 'dog', 'bird', 'fish', 'frog', 'duck', 'bear', 'lion', 'wolf', 'deer',
        'mouse', 'horse', 'sheep', 'goat', 'pig', 'cow', 'hen', 'ant', 'bee', 'bat',
        'owl', 'fox', 'seal', 'crab', 'swan', 'moth', 'worm', 'snail', 'shark', 'whale',
        // Nature
        'sun', 'moon', 'star', 'tree', 'leaf', 'rain', 'snow', 'wind', 'fire', 'lake',
        'rock', 'sand', 'hill', 'pond', 'sky', 'cloud', 'grass', 'rose', 'seed', 'vine',
        // Food
        'apple', 'grape', 'lemon', 'melon', 'peach', 'pear', 'plum', 'berry', 'candy', 'bread',
        'cake', 'pie', 'rice', 'soup', 'milk', 'egg', 'meat', 'fish', 'corn', 'bean',
        // Objects
        'ball', 'book', 'door', 'chair', 'table', 'lamp', 'clock', 'phone', 'key', 'cup',
        'bowl', 'fork', 'spoon', 'knife', 'plate', 'glass', 'box', 'bag', 'hat', 'shoe',
        // Actions/Feelings
        'play', 'jump', 'swim', 'run', 'walk', 'sing', 'talk', 'read', 'draw', 'write',
        'happy', 'smile', 'dance', 'sleep', 'dream', 'laugh', 'love', 'hope', 'wish', 'think',
        // Colors/Descriptions
        'red', 'blue', 'green', 'pink', 'gold', 'black', 'white', 'brown', 'gray', 'orange',
        'big', 'small', 'tall', 'short', 'fast', 'slow', 'hot', 'cold', 'new', 'old',
        // Places
        'home', 'park', 'shop', 'farm', 'beach', 'city', 'town', 'road', 'path', 'room'
    ],

    // Pro Mode: 6-8 letters
    pro: [
        // Space/Science
        'planet', 'rocket', 'galaxy', 'comet', 'nebula', 'meteor', 'cosmos', 'gravity', 'orbital', 'starship',
        'quantum', 'photon', 'neutron', 'proton', 'atomic', 'nuclear', 'plasma', 'energy', 'fusion', 'magnetic',
        // Fantasy
        'dragon', 'knight', 'wizard', 'castle', 'phoenix', 'unicorn', 'griffin', 'goblin', 'vampire', 'werewolf',
        'magical', 'mystic', 'enchant', 'sorcery', 'potion', 'crystal', 'amulet', 'dungeon', 'kingdom', 'throne',
        // Nature
        'forest', 'jungle', 'desert', 'island', 'glacier', 'volcano', 'tornado', 'tsunami', 'thunder', 'rainbow',
        'blossom', 'prairie', 'canyon', 'cavern', 'meadow', 'swamp', 'coral', 'lagoon', 'tundra', 'tropics',
        // Animals
        'dolphin', 'penguin', 'leopard', 'gorilla', 'panther', 'cheetah', 'buffalo', 'gazelle', 'pelican', 'octopus',
        'walrus', 'raccoon', 'hamster', 'giraffe', 'zebra', 'kangaroo', 'koala', 'parrot', 'toucan', 'iguana',
        // Music
        'guitar', 'violin', 'trumpet', 'harmony', 'melody', 'rhythm', 'concert', 'musical', 'acoustic', 'symphony',
        // Adventure
        'journey', 'explore', 'discover', 'treasure', 'mystery', 'ancient', 'legend', 'compass', 'voyage', 'mission',
        // Positive
        'awesome', 'amazing', 'perfect', 'supreme', 'ultimate', 'freedom', 'victory', 'triumph', 'champion', 'warrior',
        // Tech
        'digital', 'network', 'browser', 'website', 'database', 'software', 'hardware', 'wireless', 'keyboard', 'monitor',
        // General
        'picture', 'monster', 'captain', 'soldier', 'general', 'emperor', 'princess', 'merchant', 'scholar', 'artisan'
    ],

    // Hacker Mode: 9+ letters
    hacker: [
        // Programming
        'algorithm', 'javascript', 'typescript', 'programming', 'development', 'application', 'framework', 'repository', 'deployment', 'integration',
        'compilation', 'debugging', 'refactoring', 'abstraction', 'inheritance', 'polymorphism', 'recursion', 'serialization', 'asynchronous', 'concurrent',
        // Security
        'encryption', 'cybersecurity', 'authentication', 'authorization', 'vulnerability', 'penetration', 'exploitation', 'cryptography', 'ransomware', 'phishing',
        'firewall', 'malware', 'intrusion', 'certificate', 'biometric', 'multifactor', 'blockchain', 'decryption', 'sandboxing', 'quarantine',
        // Infrastructure
        'kubernetes', 'microservices', 'infrastructure', 'architecture', 'containerization', 'orchestration', 'virtualization', 'scalability', 'reliability', 'availability',
        'distributed', 'networking', 'monitoring', 'provisioning', 'automation', 'serverless', 'cloudcomputing', 'loadbalancing', 'redundancy', 'resilience',
        // Data
        'configuration', 'optimization', 'documentation', 'visualization', 'transformation', 'normalization', 'aggregation', 'processing', 'warehousing', 'analytics',
        // Science
        'mathematical', 'astronomical', 'biological', 'geological', 'meteorological', 'psychological', 'neurological', 'theoretical', 'experimental', 'hypothesis',
        // Complex Words
        'extraordinary', 'supernatural', 'philosophical', 'revolutionary', 'unprecedented', 'comprehensive', 'sophisticated', 'fundamental', 'instrumental', 'substantial',
        'magnificent', 'spectacular', 'phenomenal', 'exceptional', 'remarkable', 'outstanding', 'tremendous', 'incredible', 'unbelievable', 'breathtaking',
        // Nature/Science
        'constellation', 'thunderstorm', 'earthquake', 'atmosphere', 'temperature', 'precipitation', 'evaporation', 'photosynthesis', 'biodiversity', 'ecosystem',
        // Abstract
        'imagination', 'inspiration', 'determination', 'perseverance', 'achievement', 'accomplishment', 'celebration', 'appreciation', 'communication', 'collaboration',
        'understanding', 'opportunity', 'possibility', 'responsibility', 'sustainability', 'accountability', 'transparency', 'professionalism', 'championship', 'relationship'
    ]
};
