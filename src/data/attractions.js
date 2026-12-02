export const categories = ['All places', 'Shopping', 'Food', 'Culture', 'Entertainment', 'Landmarks']

export const attractions = [
  {
    id: 'siam-paragon', stationId: 'siam', name: 'Siam Paragon', category: 'Shopping',
    description: 'A landmark mall for fashion, dining and SEA LIFE Bangkok Ocean World.',
    distance: 'Direct skywalk access', direct: true, lat: 13.7466, lng: 100.5346,
    image: 'https://images.unsplash.com/photo-1519567241046-7f570eee3ce6?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'sea-life-bangkok', stationId: 'siam', name: 'SEA LIFE Bangkok Ocean World', category: 'Entertainment',
    description: 'An aquarium attraction inside Siam Paragon, featuring marine habitats and exhibits.',
    distance: 'Inside Siam Paragon', direct: true, lat: 13.7464, lng: 100.5348,
    image: 'https://images.unsplash.com/photo-1530053969600-caed2596d242?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'mbk-center', stationId: 'national-stadium', name: 'MBK Center', category: 'Shopping',
    description: 'A lively multi-level shopping center known for electronics, souvenirs and food.',
    distance: 'Approx. 350 m walk', direct: false, lat: 13.7445, lng: 100.5298,
    image: 'https://images.unsplash.com/photo-1519567241046-7f570eee3ce6?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'jim-thompson-house', stationId: 'national-stadium', name: 'Jim Thompson House Museum', category: 'Culture',
    description: 'A traditional Thai-style house museum set among tropical gardens.',
    distance: 'Approx. 650 m walk', direct: false, lat: 13.7492, lng: 100.5282,
    image: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'centralworld', stationId: 'chit-lom', name: 'centralwOrld', category: 'Shopping',
    description: 'One of Bangkok’s biggest shopping and lifestyle destinations.',
    distance: 'Approx. 450 m via skywalk', direct: false, lat: 13.7461, lng: 100.5393,
    image: 'https://images.unsplash.com/photo-1519567241046-7f570eee3ce6?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'erawan-shrine', stationId: 'chit-lom', name: 'Erawan Shrine', category: 'Culture',
    description: 'A revered Hindu shrine known for its four-faced Brahma statue and dance offerings.',
    distance: 'Approx. 500 m walk', direct: false, lat: 13.7444, lng: 100.5401,
    image: 'https://images.unsplash.com/photo-1528181304800-259b08848526?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'terminal-21', stationId: 'asok', name: 'Terminal 21 Asok', category: 'Shopping',
    description: 'A travel-themed mall with international food courts and shops.',
    distance: 'Direct skywalk access', direct: true, lat: 13.7378, lng: 100.5601,
    image: 'https://images.unsplash.com/photo-1519567241046-7f570eee3ce6?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'benchasiri-park', stationId: 'phrom-phong', name: 'Benchasiri Park', category: 'Landmarks',
    description: 'A leafy city park with contemporary sculpture and a central pond.',
    distance: 'Approx. 250 m walk', direct: false, lat: 13.7305, lng: 100.5692,
    image: 'https://images.unsplash.com/photo-1519331379826-f10be5486c6f?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'emporium', stationId: 'phrom-phong', name: 'The Emporium', category: 'Shopping',
    description: 'An upscale shopping center connected to the Phrom Phong station area.',
    distance: 'Direct skywalk access', direct: true, lat: 13.7303, lng: 100.5691,
    image: 'https://images.unsplash.com/photo-1519567241046-7f570eee3ce6?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'gateway-ekamai', stationId: 'ekkamai', name: 'Gateway Ekamai', category: 'Food',
    description: 'Japanese-inspired mall with casual dining and specialty shops.',
    distance: 'Direct station connection', direct: true, lat: 13.7198, lng: 100.5855,
    image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'chatuchak-market', stationId: 'mo-chit', name: 'Chatuchak Weekend Market', category: 'Shopping',
    description: 'A vast weekend market with clothing, crafts, antiques, plants and street food.',
    distance: 'Approx. 700 m walk', direct: false, lat: 13.7999, lng: 100.5502,
    image: 'https://images.unsplash.com/photo-1533929736458-ca588d08c8be?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'victory-monument-food', stationId: 'victory-monument', name: 'Victory Monument street food', category: 'Food',
    description: 'A busy local dining area, especially popular for boat noodles and quick eats.',
    distance: 'Around the station', direct: false, lat: 13.7644, lng: 100.5382,
    image: 'https://images.unsplash.com/photo-1559314809-0d155014e29e?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'lumphini-park', stationId: 'sala-daeng', name: 'Lumphini Park', category: 'Landmarks',
    description: 'A large green space with lakeside paths in the heart of the city.',
    distance: 'Approx. 900 m walk', direct: false, lat: 13.7308, lng: 100.5412,
    image: 'https://images.unsplash.com/photo-1519331379826-f10be5486c6f?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'sathorn-pier', stationId: 'saphan-taksin', name: 'Sathorn Central Pier', category: 'Landmarks',
    description: 'A riverside pier for Chao Phraya express boats and river sightseeing.',
    distance: 'Direct station connection', direct: true, lat: 13.7191, lng: 100.5147,
    image: 'https://images.unsplash.com/photo-1528181304800-259b08848526?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'iconsiam', stationId: 'charoen-nakhon', name: 'ICONSIAM', category: 'Shopping',
    description: 'A riverside retail and dining destination with indoor markets and cultural exhibits.',
    distance: 'Direct station connection', direct: true, lat: 13.7267, lng: 100.5102,
    image: 'https://images.unsplash.com/photo-1519567241046-7f570eee3ce6?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'paknam-market', stationId: 'pak-nam', name: 'Pak Nam Market', category: 'Food',
    description: 'A local market area near the river with fresh produce and everyday Thai eats.',
    distance: 'Approx. 300 m walk', direct: false, lat: 13.5962, lng: 100.5954,
    image: 'https://images.unsplash.com/photo-1533929736458-ca588d08c8be?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'ari-cafes', stationId: 'ari', name: 'Ari neighborhood cafés', category: 'Food',
    description: 'A relaxed neighborhood with independent cafés and local restaurants.',
    distance: 'Around the station', direct: false, lat: 13.7801, lng: 100.5448,
    image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'wat-phra-sri-mahathat', stationId: 'wat-phra-sri-mahathat', name: 'Wat Phra Sri Mahathat', category: 'Culture',
    description: 'A prominent Buddhist temple beside the BTS and MRT Pink Line interchange.',
    distance: 'Approx. 300 m walk', direct: false, lat: 13.875, lng: 100.5959,
    image: 'https://images.unsplash.com/photo-1528181304800-259b08848526?auto=format&fit=crop&w=900&q=80',
  },
]
