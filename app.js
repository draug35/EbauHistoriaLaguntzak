const topicsGrid = document.getElementById('topicsGrid');
const topicTemplate = document.getElementById('topicTemplate');
const conceptTemplate = document.getElementById('conceptTemplate');
const timeline = document.getElementById('timeline');
const searchInput = document.getElementById('search');
const clearBtn = document.getElementById('clearBtn');
const searchStatus = document.getElementById('searchStatus');
const topicCount = document.getElementById('topicCount');
const conceptCount = document.getElementById('conceptCount');

const normalized = (text) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .trim();

const allTopicEls = [];

function renderTimeline() {
  dashboardData.forEach((topic, index) => {
    const pill = document.createElement('article');
    pill.className = 'time-pill';
    pill.innerHTML = `<p>${topic.range}</p><strong>${index + 1}. ${topic.title}</strong>`;
    timeline.appendChild(pill);
  });
}

function renderTopics() {
  let totalConcepts = 0;

  dashboardData.forEach((topic, index) => {
    totalConcepts += topic.concepts.length;

    const topicNode = topicTemplate.content.firstElementChild.cloneNode(true);
    const headBtn = topicNode.querySelector('.topic-head');
    const topicIndex = topicNode.querySelector('.topic-index');
    const topicTitle = topicNode.querySelector('.topic-title');
    const topicRange = topicNode.querySelector('.topic-range');
    const topicBody = topicNode.querySelector('.topic-body');
    const conceptList = topicNode.querySelector('.concept-list');

    topicIndex.textContent = `Gaia ${index + 1}`;
    topicTitle.textContent = topic.title;
    topicRange.textContent = topic.range;

    topic.concepts.forEach(([term, definition]) => {
      const conceptNode = conceptTemplate.content.firstElementChild.cloneNode(true);
      conceptNode.querySelector('.concept-term').textContent = term;
      conceptNode.querySelector('.concept-definition').textContent = definition;
      conceptNode.dataset.search = normalized(`${term} ${definition} ${topic.title} ${topic.range}`);
      conceptList.appendChild(conceptNode);
    });

    headBtn.addEventListener('click', () => {
      const isOpen = headBtn.getAttribute('aria-expanded') === 'true';
      headBtn.setAttribute('aria-expanded', String(!isOpen));
      topicBody.hidden = isOpen;
    });

    topicsGrid.appendChild(topicNode);
    allTopicEls.push(topicNode);
  });

  topicCount.textContent = `${dashboardData.length} gai`;
  conceptCount.textContent = `${totalConcepts} kontzeptu`; 
}

function applyFilter() {
  const query = normalized(searchInput.value);
  let visibleConcepts = 0;

  allTopicEls.forEach((topicEl) => {
    const concepts = [...topicEl.querySelectorAll('.concept-item')];
    let visibleInTopic = 0;

    concepts.forEach((item) => {
      const match = item.dataset.search.includes(query);
      item.classList.toggle('hidden-by-search', !match);
      if (match) visibleInTopic += 1;
    });

    const shouldShowTopic = visibleInTopic > 0 || query.length === 0;
    topicEl.classList.toggle('hidden-by-search', !shouldShowTopic);

    const topicBody = topicEl.querySelector('.topic-body');
    const headBtn = topicEl.querySelector('.topic-head');
    if (query && shouldShowTopic) {
      topicBody.hidden = false;
      headBtn.setAttribute('aria-expanded', 'true');
    }

    visibleConcepts += visibleInTopic;
  });

  if (!query) {
    searchStatus.textContent = 'Kontzeptu guztiak bistaratzen ari dira.';
    return;
  }

  searchStatus.textContent = `${visibleConcepts} emaitza aurkitu dira "${searchInput.value}" bilaketarako.`;
}

searchInput.addEventListener('input', applyFilter);
clearBtn.addEventListener('click', () => {
  searchInput.value = '';
  applyFilter();
  searchInput.focus();
});

renderTimeline();
renderTopics();
applyFilter();
