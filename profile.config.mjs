// All profile content lives here. Edit this file, then run: node scripts/build-assets.mjs

export const profile = {
  name: 'Aphisorn Suwanno',
  tagline: ['Software developer and IT officer.', 'Building private, on-premise systems'],
  chips: ['Songkhla, Thailand', 'B.Sc. Computer Science, SKRU', 'aphisorn2003@gmail.com'],

  now: [
    { label: 'Now building', dot: '#58a6ff', title: 'App core', text: 'Reusable TypeScript starter for internal web apps.' },
    { label: 'Now building', dot: '#58a6ff', title: 'Deploy tooling', text: 'CI/CD and guarded releases for in-house systems.' },
    { label: 'Exploring', dot: '#d2a8ff', title: 'Local AI', text: 'Self-hosted language models, data stays in-house.' },
  ],

  skills: [
    {
      title: 'Build',
      groups: [
        { tone: 'blue', items: ['TypeScript', 'JavaScript', 'Python', 'PHP', 'C++'] },
        { tone: 'violet', items: ['Node.js', 'React', 'Vite', 'Tailwind CSS', 'LINE'] },
        { tone: 'green', items: ['MariaDB', 'MySQL', 'PostgreSQL'] },
      ],
    },
    {
      title: 'Run',
      groups: [
        { tone: 'orange', items: ['Ubuntu', 'Apache', 'PM2', 'Cloudflare Tunnel', 'Docker', 'Helm', 'GitOps', 'Jenkins', 'SonarQube'] },
        { tone: 'aqua', items: ['Switches', 'VLAN', 'DHCP', 'Firewalls'] },
      ],
    },
    {
      title: 'AI and IoT',
      groups: [
        { tone: 'magenta', items: ['Ollama', 'PyTorch', 'TensorFlow'] },
        { tone: 'yellow', items: ['Arduino', 'ESP8266', 'Blynk'] },
      ],
    },
    {
      title: 'Tools',
      groups: [{ tone: 'neutral', items: ['Git', 'GitHub', 'VS Code', 'DBeaver', 'Jira'] }],
    },
  ],

  projects: [
    { name: 'App-Core', url: 'https://github.com/Mayochiki03/App-Core', text: 'TypeScript starter kit for internal web apps.', lang: 'TypeScript' },
    { name: 'llm-studio', url: 'https://github.com/Mayochiki03/llm-studio', text: 'Manage, train and test local language models.', lang: 'Python' },
    { name: 'ci-cd-ha-demo', url: 'https://github.com/Mayochiki03/ci-cd-ha-demo', text: 'CI/CD and high-availability deploy experiment.', lang: 'JavaScript' },
    { name: 'Smart_Stock_Advisor', url: 'https://github.com/Mayochiki03/Smart_Stock_Advisor', text: 'LSTM stock prediction with a live Streamlit app.', lang: 'Python' },
  ],

  private: [
    'Queue and booking systems with LINE login',
    'In-house deploy console with guarded releases',
    'Backend platform with API-key access and role-based admin',
    'Point-of-sale and document management systems',
  ],

  links: [
    { label: 'GitHub', file: 'link-github.svg', url: 'https://github.com/Mayochiki03' },
    { label: 'Facebook', file: 'link-facebook.svg', url: 'https://www.facebook.com/aphisorn.suwanno' },
    { label: 'Email', file: 'link-email.svg', url: 'mailto:aphisorn2003@gmail.com' },
  ],
};
