// 전역 변수
let todos = [];
let currentDate = new Date();
let editingTodoId = null;
let currentFilter = 'all'; // 'all', 'pending', 'completed'

// DOM 요소들
const todoInput = document.getElementById('todoInput');
const todoDate = document.getElementById('todoDate');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');
const listViewBtn = document.getElementById('listViewBtn');
const calendarViewBtn = document.getElementById('calendarViewBtn');
const listView = document.getElementById('listView');
const calendarView = document.getElementById('calendarView');
const calendarGrid = document.getElementById('calendarGrid');
const currentMonth = document.getElementById('currentMonth');
const prevMonth = document.getElementById('prevMonth');
const nextMonth = document.getElementById('nextMonth');
const editModal = document.getElementById('editModal');
const editTodoInput = document.getElementById('editTodoInput');
const editTodoDate = document.getElementById('editTodoDate');
const saveEditBtn = document.getElementById('saveEditBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const closeModal = document.querySelector('.close');
const showAllBtn = document.getElementById('showAllBtn');
const showPendingBtn = document.getElementById('showPendingBtn');
const showCompletedBtn = document.getElementById('showCompletedBtn');

// 초기화
document.addEventListener('DOMContentLoaded', function() {
    loadTodos();
    setDefaultDate();
    renderTodoList();
    renderCalendar();
    
    // 이벤트 리스너 등록
    addBtn.addEventListener('click', addTodo);
    todoInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') addTodo();
    });
    
    listViewBtn.addEventListener('click', () => switchView('list'));
    calendarViewBtn.addEventListener('click', () => switchView('calendar'));
    
    prevMonth.addEventListener('click', () => changeMonth(-1));
    nextMonth.addEventListener('click', () => changeMonth(1));
    
    saveEditBtn.addEventListener('click', saveEdit);
    cancelEditBtn.addEventListener('click', closeEditModal);
    closeModal.addEventListener('click', closeEditModal);
    
    // 필터 버튼 이벤트
    showAllBtn.addEventListener('click', () => setFilter('all'));
    showPendingBtn.addEventListener('click', () => setFilter('pending'));
    showCompletedBtn.addEventListener('click', () => setFilter('completed'));
    
    // 모달 외부 클릭 시 닫기
    window.addEventListener('click', function(e) {
        if (e.target === editModal) {
            closeEditModal();
        }
    });
});

// 로컬스토리지에서 할일 목록 불러오기
function loadTodos() {
    const savedTodos = localStorage.getItem('todos');
    if (savedTodos) {
        todos = JSON.parse(savedTodos);
    }
}

// 로컬스토리지에 할일 목록 저장하기
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

// 기본 날짜 설정 (오늘 날짜)
function setDefaultDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    todoDate.value = `${year}-${month}-${day}`;
}

// 할일 추가
function addTodo() {
    const text = todoInput.value.trim();
    const date = todoDate.value;
    
    if (!text) {
        alert('할일을 입력해주세요!');
        return;
    }
    
    if (!date) {
        alert('날짜를 선택해주세요!');
        return;
    }
    
    const todo = {
        id: Date.now(),
        text: text,
        date: date,
        completed: false
    };
    
    todos.push(todo);
    saveTodos();
    
    todoInput.value = '';
    setDefaultDate();
    
    renderTodoList();
    renderCalendar();
}

// 할일 완료 상태 토글
function toggleTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        saveTodos();
        renderTodoList();
        renderCalendar();
    }
}

// 할일 삭제
function deleteTodo(id) {
    if (confirm('정말로 삭제하시겠습니까?')) {
        todos = todos.filter(todo => todo.id !== id);
        saveTodos();
        renderTodoList();
        renderCalendar();
    }
}

// 할일 수정 모달 열기
function editTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        editingTodoId = id;
        editTodoInput.value = todo.text;
        editTodoDate.value = todo.date;
        editModal.style.display = 'block';
    }
}

// 할일 수정 저장
function saveEdit() {
    const text = editTodoInput.value.trim();
    const date = editTodoDate.value;
    
    if (!text) {
        alert('할일을 입력해주세요!');
        return;
    }
    
    if (!date) {
        alert('날짜를 선택해주세요!');
        return;
    }
    
    const todoIndex = todos.findIndex(t => t.id === editingTodoId);
    if (todoIndex !== -1) {
        todos[todoIndex].text = text;
        todos[todoIndex].date = date;
        saveTodos();
        renderTodoList();
        renderCalendar();
        closeEditModal();
    }
}

// 수정 모달 닫기
function closeEditModal() {
    editModal.style.display = 'none';
    editingTodoId = null;
    editTodoInput.value = '';
    editTodoDate.value = '';
}

// 뷰 전환
function switchView(view) {
    if (view === 'list') {
        listView.classList.add('active');
        calendarView.classList.remove('active');
        listViewBtn.classList.add('active');
        calendarViewBtn.classList.remove('active');
    } else {
        listView.classList.remove('active');
        calendarView.classList.add('active');
        listViewBtn.classList.remove('active');
        calendarViewBtn.classList.add('active');
    }
}

// 필터 설정
function setFilter(filter) {
    currentFilter = filter;
    
    // 필터 버튼 활성화 상태 업데이트
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    
    if (filter === 'all') {
        showAllBtn.classList.add('active');
    } else if (filter === 'pending') {
        showPendingBtn.classList.add('active');
    } else if (filter === 'completed') {
        showCompletedBtn.classList.add('active');
    }
    
    renderTodoList();
}

// 리스트 뷰 렌더링
function renderTodoList() {
    todoList.innerHTML = '';
    
    // 필터에 따른 할일 필터링
    let filteredTodos = todos;
    if (currentFilter === 'pending') {
        filteredTodos = todos.filter(todo => !todo.completed);
    } else if (currentFilter === 'completed') {
        filteredTodos = todos.filter(todo => todo.completed);
    }
    
    if (filteredTodos.length === 0) {
        let message = '';
        if (currentFilter === 'pending') {
            message = '진행중인 할일이 없습니다.';
        } else if (currentFilter === 'completed') {
            message = '완료된 할일이 없습니다.';
        } else {
            message = '등록된 할일이 없습니다.';
        }
        todoList.innerHTML = `<li style="text-align: center; color: #666; padding: 20px;">${message}</li>`;
        return;
    }
    
    // 날짜순으로 정렬
    const sortedTodos = [...filteredTodos].sort((a, b) => new Date(a.date) - new Date(b.date));
    
    sortedTodos.forEach(todo => {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        
        const formattedDate = formatDate(todo.date);
        
        li.innerHTML = `
            <div class="todo-content">
                <div class="todo-checkbox ${todo.completed ? 'checked' : ''}" onclick="toggleTodo(${todo.id})"></div>
                <div class="todo-text-container">
                    <div class="todo-text">${todo.text}</div>
                    <div class="todo-date">${formattedDate}</div>
                </div>
            </div>
            <div class="todo-actions">
                <button class="edit-btn" onclick="editTodo(${todo.id})">수정</button>
                <button class="delete-btn" onclick="deleteTodo(${todo.id})">삭제</button>
            </div>
        `;
        
        todoList.appendChild(li);
    });
}

// 달력 렌더링
function renderCalendar() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    // 현재 월 표시
    currentMonth.textContent = `${year}년 ${month + 1}월`;
    
    // 달력 그리드 초기화
    calendarGrid.innerHTML = '';
    
    // 요일 헤더
    const weekdays = ['일', '월', '화', '수', '목', '금', '토'];
    weekdays.forEach(day => {
        const dayHeader = document.createElement('div');
        dayHeader.className = 'calendar-day-header';
        dayHeader.textContent = day;
        dayHeader.style.textAlign = 'center';
        dayHeader.style.fontWeight = 'bold';
        dayHeader.style.padding = '10px';
        dayHeader.style.color = '#6c5ce7';
        calendarGrid.appendChild(dayHeader);
    });
    
    // 첫 번째 날과 마지막 날 계산
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    // 달력 날짜들 생성
    for (let i = 0; i < 42; i++) {
        const date = new Date(startDate);
        date.setDate(startDate.getDate() + i);
        
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day';
        
        // 다른 월의 날짜인지 확인
        if (date.getMonth() !== month) {
            dayElement.classList.add('other-month');
        }
        
        // 오늘 날짜인지 확인
        const today = new Date();
        if (date.toDateString() === today.toDateString()) {
            dayElement.classList.add('today');
        }
        
        // 날짜 번호
        const dayNumber = document.createElement('div');
        dayNumber.className = 'day-number';
        dayNumber.textContent = date.getDate();
        dayElement.appendChild(dayNumber);
        
        // 해당 날짜의 할일들
        const dayTodos = document.createElement('div');
        dayTodos.className = 'day-todos';
        
        const dateString = formatDateForStorage(date);
        const todosForDay = todos.filter(todo => todo.date === dateString);
        
        todosForDay.forEach(todo => {
            const todoElement = document.createElement('div');
            todoElement.className = `day-todo-item ${todo.completed ? 'completed' : ''}`;
            todoElement.textContent = todo.text;
            todoElement.title = todo.text; // 툴팁으로 전체 텍스트 표시
            dayTodos.appendChild(todoElement);
        });
        
        dayElement.appendChild(dayTodos);
        calendarGrid.appendChild(dayElement);
    }
}

// 월 변경
function changeMonth(direction) {
    currentDate.setMonth(currentDate.getMonth() + direction);
    renderCalendar();
}

// 날짜 포맷팅 (표시용)
function formatDate(dateString) {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const weekdays = ['일', '월', '화', '수', '목', '금', '토'];
    const weekday = weekdays[date.getDay()];
    
    return `${year}년 ${month}월 ${day}일 (${weekday})`;
}

// 날짜 포맷팅 (저장용)
function formatDateForStorage(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}
