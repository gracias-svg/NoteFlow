import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [notes, setNotes] = useState([]);
  const [noteText, setNoteText] = useState('');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteTags, setNoteTags] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTag, setFilterTag] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('myNotes');
    if (saved) {
      setNotes(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('myNotes', JSON.stringify(notes));
  }, [notes]);

  const addNote = () => {
    if (noteText.trim() === '') return;
    
    const newNote = {
      id: Date.now(),
      title: noteTitle || 'Untitled',
      text: noteText,
      tags: noteTags.split(',').map(tag => tag.trim()).filter(tag => tag),
      pinned: false,
      createdAt: new Date().toISOString()
    };
    
    setNotes([newNote, ...notes]);
    setNoteText('');
    setNoteTitle('');
    setNoteTags('');
  };

  const deleteNote = (id) => {
    setNotes(notes.filter(note => note.id !== id));
  };

  const togglePin = (id) => {
    setNotes(notes.map(note => 
      note.id === id ? { ...note, pinned: !note.pinned } : note
    ));
  };

  const exportData = () => {
    const dataStr = JSON.stringify(notes, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'my-notes-backup.json';
    link.click();
  };

  const importData = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const imported = JSON.parse(e.target.result);
          setNotes(imported);
          alert('Notes imported successfully!');
        } catch (error) {
          alert('Error importing file. Please check the file format.');
        }
      };
      reader.readAsText(file);
    }
  };

  const refreshData = () => {
    const saved = localStorage.getItem('myNotes');
    if (saved) {
      setNotes(JSON.parse(saved));
      alert('Data refreshed!');
    }
  };

  const emailNote = (note) => {
    const subject = encodeURIComponent(note.title);
    const body = encodeURIComponent(note.text);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  const filteredNotes = notes
    .filter(note => 
      note.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
      note.title.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .filter(note => 
      filterTag === '' || note.tags.includes(filterTag)
    )
    .sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return 0;
    });

  const allTags = [...new Set(notes.flatMap(note => note.tags))];

  return (
    <div className="App">
      <header className="app-header">
        <h1>📝 My Notes App</h1>
        <p>Total notes: {notes.length}</p>
      </header>

      <div className="controls">
        <button onClick={exportData} className="btn-secondary">💾 Export Backup</button>
        <label className="btn-secondary">
          📥 Import
          <input type="file" accept=".json" onChange={importData} style={{display: 'none'}} />
        </label>
        <button onClick={refreshData} className="btn-secondary">🔄 Refresh</button>
      </div>

      <div className="add-note-section">
        <input
          type="text"
          placeholder="Note title..."
          value={noteTitle}
          onChange={(e) => setNoteTitle(e.target.value)}
          className="input-field"
        />
        <textarea
          placeholder="Write your note here..."
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
          className="textarea-field"
          rows="4"
        />
        <input
          type="text"
          placeholder="Tags (comma separated)..."
          value={noteTags}
          onChange={(e) => setNoteTags(e.target.value)}
          className="input-field"
        />
        <button onClick={addNote} className="btn-primary">➕ Add Note</button>
      </div>

      <div className="search-section">
        <input
          type="text"
          placeholder="🔍 Search notes..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="input-field"
        />
        <select 
          value={filterTag} 
          onChange={(e) => setFilterTag(e.target.value)}
          className="input-field"
        >
          <option value="">All Tags</option>
          {allTags.map(tag => (
            <option key={tag} value={tag}>{tag}</option>
          ))}
        </select>
      </div>

      <div className="notes-list">
        {filteredNotes.length === 0 ? (
          <p className="empty-message">No notes yet. Add your first note above! 👆</p>
        ) : (
          filteredNotes.map(note => (
            <div key={note.id} className={`note-card ${note.pinned ? 'pinned' : ''}`}>
              <div className="note-header">
                <h3>{note.title}</h3>
                <button onClick={() => togglePin(note.id)} className="btn-icon">
                  {note.pinned ? '📌' : '📍'}
                </button>
              </div>
              <p className="note-text">{note.text}</p>
              {note.tags.length > 0 && (
                <div className="note-tags">
                  {note.tags.map(tag => (
                    <span key={tag} className="tag">{tag}</span>
                  ))}
                </div>
              )}
              <div className="note-actions">
                <button onClick={() => emailNote(note)} className="btn-small">📧 Email</button>
                <button onClick={() => deleteNote(note.id)} className="btn-small btn-delete">🗑️ Delete</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default App;