import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [memos, setMemos] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editDueDate, setEditDueDate] = useState('');
  const [showCompleted, setShowCompleted] = useState(false);
  const [notificationShown, setNotificationShown] = useState(new Set());

  // 로컬 스토리지에서 메모 불러오기
  useEffect(() => {
    const savedMemos = localStorage.getItem('memos');
    if (savedMemos) {
      setMemos(JSON.parse(savedMemos));
    }
  }, []);

  // 메모가 변경될 때마다 로컬 스토리지에 저장
  useEffect(() => {
    localStorage.setItem('memos', JSON.stringify(memos));
  }, [memos]);

  // 완료된 메모 중 일주일 지난 것 자동 삭제
  useEffect(() => {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    
    setMemos(prevMemos => {
      return prevMemos.filter(memo => {
        if (memo.completed && memo.completedAt) {
          const completedDate = new Date(memo.completedAt);
          return completedDate > oneWeekAgo;
        }
        return true;
      });
    });
  }, []);

  // 완료 예정 하루 전 알림 체크
  useEffect(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const memosDueTomorrow = memos.filter(memo => {
      if (!memo.dueDate || memo.completed) return false;
      const dueDate = new Date(memo.dueDate);
      dueDate.setHours(0, 0, 0, 0);
      return dueDate.getTime() === tomorrow.getTime() && !notificationShown.has(memo.id);
    });

    if (memosDueTomorrow.length > 0) {
      const memoTitles = memosDueTomorrow.map(m => m.title || '(제목 없음)').join(', ');
      alert(`⚠️ 내일 완료 예정인 메모가 있습니다:\n${memoTitles}`);
      
      // 알림을 표시한 메모 ID 저장
      setNotificationShown(prev => {
        const newSet = new Set(prev);
        memosDueTomorrow.forEach(m => newSet.add(m.id));
        return newSet;
      });
    }
  }, [memos, notificationShown]);

  // 새 메모 생성
  const createNewMemo = () => {
    const newMemo = {
      id: Date.now(),
      title: '',
      content: '',
      dueDate: '',
      completed: false,
      completedAt: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setMemos([newMemo, ...memos]);
    setEditingId(newMemo.id);
    setEditTitle('');
    setEditContent('');
    setEditDueDate('');
  };

  // 수정 모드 시작
  const startEdit = (memo) => {
    setEditingId(memo.id);
    setEditTitle(memo.title || '');
    setEditContent(memo.content || '');
    setEditDueDate(memo.dueDate || '');
  };

  // 메모 저장
  const saveMemo = () => {
    if (editingId === null) return;

    setMemos(memos.map(memo => {
      if (memo.id === editingId) {
        return {
          ...memo,
          title: editTitle,
          content: editContent,
          dueDate: editDueDate,
          updatedAt: new Date().toISOString()
        };
      }
      return memo;
    }));

    setEditingId(null);
    setEditTitle('');
    setEditContent('');
    setEditDueDate('');
  };

  // 메모 삭제
  const deleteMemo = (id) => {
    if (window.confirm('정말 이 메모를 삭제하시겠습니까?')) {
      setMemos(memos.filter(memo => memo.id !== id));
      if (editingId === id) {
        setEditingId(null);
        setEditTitle('');
        setEditContent('');
        setEditDueDate('');
      }
    }
  };

  // 완료 상태 토글
  const toggleComplete = (id) => {
    setMemos(memos.map(memo => {
      if (memo.id === id) {
        return {
          ...memo,
          completed: !memo.completed,
          completedAt: !memo.completed ? new Date().toISOString() : null,
          updatedAt: new Date().toISOString()
        };
      }
      return memo;
    }));
  };

  // 검색 및 완료 상태 필터링
  const filteredMemos = memos.filter(memo => {
    // 완료 상태 필터
    if (showCompleted && !memo.completed) return false;
    if (!showCompleted && memo.completed) return false;
    
    // 검색 필터
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      (memo.title || '').toLowerCase().includes(query) ||
      (memo.content || '').toLowerCase().includes(query)
    );
  });

  // 완료 예정일까지 남은 일수 계산
  const getDaysUntilDue = (dueDate) => {
    if (!dueDate) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);
    const diffTime = due - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 pb-8">
      {/* Header */}
      <nav className="bg-gradient-to-r from-indigo-600 to-purple-600 shadow-lg">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <h1 className="text-3xl md:text-4xl font-bold text-white flex items-center">
              <svg className="w-8 h-8 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              메모 앱
            </h1>
            <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
              <div className="flex gap-2">
                <button
                  onClick={() => setShowCompleted(false)}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    !showCompleted
                      ? 'bg-white text-indigo-600 shadow-md'
                      : 'bg-white/20 text-white hover:bg-white/30'
                  }`}
                >
                  <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  진행 중
                </button>
                <button
                  onClick={() => setShowCompleted(true)}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    showCompleted
                      ? 'bg-white text-indigo-600 shadow-md'
                      : 'bg-white/20 text-white hover:bg-white/30'
                  }`}
                >
                  <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  완료됨
                </button>
              </div>
              <div className="relative w-full md:w-80">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input
                  type="text"
                  className="block w-full pl-10 pr-3 py-2 border border-transparent rounded-lg bg-white/90 backdrop-blur-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white focus:bg-white transition-all"
                  placeholder="메모 검색..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="container mx-auto px-4 mt-6">
        {/* New Memo Button */}
        <div className="mb-6">
          <button
            onClick={createNewMemo}
            disabled={editingId !== null}
            className="w-full py-4 px-6 bg-white/90 backdrop-blur-sm hover:bg-white text-indigo-600 font-semibold rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            새 메모 만들기
          </button>
        </div>

        {/* Empty State */}
        {filteredMemos.length === 0 ? (
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-12 text-center">
            <svg className="w-24 h-24 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
            <h3 className="text-2xl font-bold text-gray-700 mb-2">
              {searchQuery ? '검색 결과가 없습니다.' : '메모가 없습니다.'}
            </h3>
            <p className="text-gray-500">
              {searchQuery ? '다른 검색어를 시도해보세요.' : '새 메모를 만들어보세요!'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredMemos.map(memo => (
              <div
                key={memo.id}
                className={`bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 flex flex-col ${
                  editingId === memo.id ? 'ring-4 ring-indigo-500' : ''
                } ${memo.completed ? 'opacity-75 bg-gray-50' : ''}`}
              >
                {editingId === memo.id ? (
                  <div className="p-6 flex flex-col flex-grow">
                    <input
                      type="text"
                      className="w-full px-4 py-3 mb-4 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-lg font-semibold"
                      placeholder="제목"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      autoFocus
                    />
                    <textarea
                      className="w-full px-4 py-3 mb-4 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                      placeholder="내용을 입력하세요..."
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      rows="6"
                    />
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        완료 예정일
                      </label>
                      <input
                        type="date"
                        className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        value={editDueDate}
                        onChange={(e) => setEditDueDate(e.target.value)}
                      />
                    </div>
                    <div className="flex gap-3 mt-auto">
                      <button
                        onClick={saveMemo}
                        className="flex-1 py-2.5 px-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all shadow-md hover:shadow-lg"
                      >
                        <svg className="w-5 h-5 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        저장
                      </button>
                      <button
                        onClick={() => {
                          setEditingId(null);
                          setEditTitle('');
                          setEditContent('');
                          setEditDueDate('');
                        }}
                        className="flex-1 py-2.5 px-4 bg-gray-500 text-white font-semibold rounded-lg hover:bg-gray-600 transition-all shadow-md hover:shadow-lg"
                      >
                        <svg className="w-5 h-5 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                        취소
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="p-4 border-b border-gray-200 flex items-start justify-between">
                      <div className="flex items-center flex-1 min-w-0">
                        <input
                          type="checkbox"
                          checked={memo.completed || false}
                          onChange={() => toggleComplete(memo.id)}
                          className="w-5 h-5 text-indigo-600 rounded focus:ring-indigo-500 cursor-pointer mr-3 flex-shrink-0"
                          title={memo.completed ? '완료 취소' : '완료'}
                        />
                        <h3 className={`text-lg font-bold text-gray-800 truncate ${memo.completed ? 'line-through text-gray-400' : ''}`}>
                          {memo.title || '(제목 없음)'}
                        </h3>
                      </div>
                      <button
                        onClick={() => deleteMemo(memo.id)}
                        className="ml-2 p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors flex-shrink-0"
                        title="삭제"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                    <div className="p-4 flex-grow flex flex-col">
                      {memo.dueDate && (
                        <div className={`mb-3 p-3 rounded-lg ${
                          memo.completed
                            ? 'bg-gray-100 text-gray-600'
                            : 'bg-indigo-50 text-indigo-700'
                        }`}>
                          <div className="flex items-center justify-between flex-wrap gap-2">
                            <span className="text-sm font-medium">
                              <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                              {new Date(memo.dueDate).toLocaleDateString('ko-KR')}
                            </span>
                            {!memo.completed && (() => {
                              const daysLeft = getDaysUntilDue(memo.dueDate);
                              if (daysLeft !== null) {
                                if (daysLeft < 0) {
                                  return <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-semibold">지연 {Math.abs(daysLeft)}일</span>;
                                } else if (daysLeft === 0) {
                                  return <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-semibold">오늘</span>;
                                } else if (daysLeft === 1) {
                                  return <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-semibold">내일</span>;
                                } else {
                                  return <span className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-semibold">{daysLeft}일 남음</span>;
                                }
                              }
                              return null;
                            })()}
                          </div>
                        </div>
                      )}
                      <p className="text-gray-600 mb-4 flex-grow whitespace-pre-wrap break-words min-h-[60px]">
                        {memo.content || '(내용 없음)'}
                      </p>
                      {memo.completed && memo.completedAt && (
                        <div className="mb-4 p-2 bg-green-50 text-green-700 rounded-lg">
                          <span className="text-sm font-medium">
                            <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            완료일: {new Date(memo.completedAt).toLocaleDateString('ko-KR')}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="p-4 border-t border-gray-200 flex items-center justify-between bg-gray-50">
                      <button
                        onClick={() => startEdit(memo)}
                        disabled={memo.completed}
                        className="px-4 py-2 text-indigo-600 border border-indigo-600 rounded-lg hover:bg-indigo-600 hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
                      >
                        <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                        수정
                      </button>
                      <span className="text-xs text-gray-500 flex items-center">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {new Date(memo.updatedAt).toLocaleString('ko-KR')}
                      </span>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
