{
  const atlasCases = {
    land: {
      question: 'How is built-up land use linked to consumption?',
      directions: ['Start with land use', 'Start with final demand'],
      source: 'Ecological Footprint · Research in progress',
      link: ['Read about Canada’s built-up land', 'projects.html#ecological-footprint'],
      evidence: [
        ['Scope and units', 'The 2019 analysis covers land occupied by buildings and roads in Canada. Physical area is estimated in hectares. In Ecological Footprint accounting, global hectares are used to compare areas at world-average productivity.'],
        ['Method', 'Land is assigned first to households and industries. Multi-regional input–output tables are then used to trace industrial land occupation through supply chains to final purchases.'],
        ['Validation in progress', 'Checks against mapped land area are being developed. The atlas illustrates the links being traced.'],
      ],
      reference: ['Read Global Footprint Network’s accounting definitions', 'https://footprintnetwork.org/our-work/ecological-footprint/'],
      nodes: [
        ['Land', 'Buildings and roads', 'Land covered by buildings and roads', 'The analysis estimates how many hectares buildings and roads cover, then allocates that area to households and industries.'],
        ['Direct use', 'Households', 'Direct household land use', 'The land occupied by homes is direct household land use. Household purchases are also linked to land used by suppliers.'],
        ['Business use', 'Industries', 'Land occupied by industries', 'Factories and other workplaces occupy land directly. The land used to make a product can be traced through the supply chain to its final buyer.'],
        ['Consumption', 'Goods and services', 'Land use attributed to final demand', 'Final demand includes household purchases, government spending, and investment. For example, the land occupied by producers of construction materials can be attributed to investment in buildings.'],
      ],
    },
    energy: {
      question: 'How does road electrification change energy use?',
      directions: ['Start with vehicles', 'Start with energy supply'],
      source: 'LowGrow · Scenario modelling',
      link: ['Read about the LowGrow project', 'projects.html#lowgrow'],
      evidence: [
        ['Scenario comparison', 'The comparison varies assumptions about road electrification in Canada. Final energy use by vehicles is tracked separately from conversion losses in the energy supply system.'],
        ['Model', 'Road transport is analysed within LowGrow, a model of the Canadian economy. The original model structure was published by Tim Jackson and Peter Victor.'],
        ['Interpretation', 'Scenario results depend on assumptions about the pace of electrification, vehicle efficiency, and how electricity is generated.'],
      ],
      reference: ['Read the original LowGrow model paper', 'https://doi.org/10.1016/j.ecolecon.2020.106787'],
      nodes: [
        ['Final energy use', 'Road vehicles', 'Fuel and electricity use by road vehicles', 'Final energy is measured at the point of use. For road transport, it includes fuel delivered to vehicles and electricity supplied for charging.'],
        ['Fuels', 'Gasoline and diesel', 'Direct fuel use in road transport', 'Gasoline and diesel are counted where vehicles consume them. LowGrow compares how this fuel demand changes under different road electrification scenarios.'],
        ['Electricity', 'Charging and generation', 'Electricity demand and power generation', 'Electricity demand from vehicle charging is linked to power generation. If fuels are used to generate that electricity, the associated conversion losses are counted in the energy supply system.'],
        ['Canada', 'Energy supply', 'Energy supply in the LowGrow model', 'LowGrow links road transport demand to Canada’s fuel and electricity supply. Scenario comparisons show how assumptions about electrification affect both fuel use and electricity demand.'],
      ],
    },
    vienna: {
      question: 'How do industries in Vienna depend on one another for resources?',
      directions: ['Start with one industry', 'Start with the city'],
      source: 'Vienna · Published study',
      connections: [[0, 1], [1, 2], [1, 3], [2, 3]],
      link: ['Read the Vienna network study', 'https://doi.org/10.1016/j.clpl.2022.100019'],
      evidence: [
        ['Inputs', 'Input–output tables for Vienna were extended with emergy, a measure of the environmental work needed to supply resources, expressed in a common energy unit.'],
        ['Method', 'Ecological network analysis was used to examine direct and indirect links between industries.'],
        ['Published finding', 'Agriculture, forestry, and fishing showed the greatest energy dependence on other sectors in the Vienna model. The ranking applies to the sectors represented in that case study.'],
      ],
      reference: ['Read the related Vienna footprint comparison', 'https://doi.org/10.1016/j.clpl.2024.100058'],
      nodes: [
        ['Within an industry', 'A local industry', 'Direct resource use by an industry', 'Direct resource use includes energy and materials consumed by the industry itself, such as electricity used to run its equipment.'],
        ['One link', 'Direct suppliers', 'Purchases from direct suppliers', 'The Vienna study used transactions between industries to identify direct links, such as the goods and services an industry buys from its suppliers.'],
        ['Several links', 'Upstream suppliers', 'Indirect use through supply chains', 'Direct suppliers buy inputs from other producers. Tracing those purchases shows how an industry depends on resources used further up its supply chain.'],
        ['Across the city', 'Vienna’s economy', 'Resource dependencies across Vienna', 'The Vienna study combined direct and indirect links to assess how strongly industries depended on one another for resources across the city.'],
      ],
    },
  };

  const atlas = document.querySelector('.atlas-interactive');
  const choices = [...atlas.querySelectorAll('[data-atlas-topic]')];
  const directions = [...atlas.querySelectorAll('[data-atlas-direction]')];
  const nodes = [...atlas.querySelectorAll('[data-atlas-node]')];
  const canvas = atlas.querySelector('.atlas-lines');
  const context = canvas.getContext('2d');
  const method = atlas.querySelector('.atlas-method');
  const question = atlas.querySelector('.atlas-question');
  const source = atlas.querySelector('.atlas-source');
  const title = atlas.querySelector('.atlas-reading h4');
  const description = atlas.querySelector('.atlas-description');
  const study = atlas.querySelector('.atlas-study');
  const evidenceRows = [...atlas.querySelectorAll('.atlas-evidence > div')];
  const reference = atlas.querySelector('.atlas-reference');
  const connections = [[0, 1], [0, 2], [1, 3], [2, 3]];
  let topic = 'land';
  let reversed = false;
  let selected = 0;

  function rectInMap(node, map) {
    const rect = node.getBoundingClientRect();
    return {
      x: rect.left + rect.width / 2 - map.left,
      y: rect.top + rect.height / 2 - map.top,
      rx: rect.width / 2 + 5,
      ry: rect.height / 2 + 5,
    };
  }

  function edgeOfNode(node, dx, dy) {
    const f = 1 / Math.max(Math.abs(dx) / node.rx, Math.abs(dy) / node.ry);
    return {x: node.x + dx * f, y: node.y + dy * f};
  }

  function drawAtlas() {
    if (!context) return;
    const map = canvas.getBoundingClientRect();
    if (!map.width || !map.height) return;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(map.width * scale);
    canvas.height = Math.round(map.height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
    context.lineCap = 'round';
    context.lineJoin = 'round';

    const color = getComputedStyle(atlas).getPropertyValue('--atlas-highlight').trim();
    const points = nodes.map(node => rectInMap(node, map));
    for (const [first, last] of atlasCases[topic].connections ?? connections) {
      const a = points[reversed ? last : first];
      const b = points[reversed ? first : last];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const start = edgeOfNode(a, dx, dy);
      const end = edgeOfNode(b, -dx, -dy);
      const angle = Math.atan2(dy, dx);
      const featured = selected === first || selected === last;
      const arrow = featured ? 7 : 5;
      context.strokeStyle = featured ? color : '#7b817e';
      context.lineWidth = featured ? 2.3 : 1.25;
      context.setLineDash(featured ? [] : [3, 4]);
      context.beginPath();
      context.moveTo(start.x, start.y);
      context.lineTo(end.x, end.y);
      context.stroke();
      context.setLineDash([]);
      context.beginPath();
      context.moveTo(end.x - arrow * Math.cos(angle - .56), end.y - arrow * Math.sin(angle - .56));
      context.lineTo(end.x, end.y);
      context.lineTo(end.x - arrow * Math.cos(angle + .56), end.y - arrow * Math.sin(angle + .56));
      context.stroke();
    }
  }

  function updateAtlas() {
    const current = atlasCases[topic];
    atlas.dataset.topic = topic;
    for (const button of choices) {
      button.setAttribute('aria-pressed', String(button.dataset.atlasTopic === topic));
    }
    directions.forEach((button, index) => {
      button.textContent = current.directions[index];
      button.setAttribute('aria-pressed', String(Boolean(index) === reversed));
    });
    nodes.forEach((node, index) => {
      const [scale, label] = current.nodes[index];
      node.querySelector('small').textContent = scale;
      node.querySelector('strong').textContent = label;
      node.setAttribute('aria-pressed', String(index === selected));
      node.classList.toggle('is-start', index === (reversed ? 3 : 0));
    });
    const [, , heading, body] = current.nodes[selected];
    question.textContent = current.question;
    source.textContent = current.source;
    title.textContent = heading;
    description.textContent = body;
    evidenceRows.forEach((row, index) => {
      const [label, text] = current.evidence[index];
      row.querySelector('dt').textContent = label;
      row.querySelector('dd').textContent = text;
    });
    [reference.textContent, reference.href] = current.reference;
    [study.textContent, study.href] = current.link;
    drawAtlas();
  }

  for (const button of choices) {
    button.addEventListener('click', () => {
      topic = button.dataset.atlasTopic;
      selected = 0;
      reversed = false;
      method.open = false;
      updateAtlas();
    });
  }
  for (const button of directions) {
    button.addEventListener('click', () => {
      reversed = button.dataset.atlasDirection === 'reverse';
      selected = reversed ? 3 : 0;
      updateAtlas();
    });
  }
  for (const button of nodes) {
    button.addEventListener('click', () => {
      selected = Number(button.dataset.atlasNode);
      updateAtlas();
    });
  }

  atlas.hidden = false;
  updateAtlas();
  new ResizeObserver(drawAtlas).observe(canvas);
}
