import './Header.css';

export default function Header({
  title = 'Issue Tracker',
  isSearchVisible = false,
  searchValue = '',
  onSearchChange = () => {}
}) {
  const handleSearchChange = (e) => {
    onSearchChange(e.target.value);
  };

  return (
    <header className="app-header">
      <div className="app-header__inner">
        {isSearchVisible && (
          <div className="app-header__search">
            <input
              type="text"
              className="form-control"
              value={searchValue}
              onChange={handleSearchChange}
              placeholder="Search issues..."
              aria-label="Search issues"
            />
          </div>
        )}
        <div className="app-header__title">{title}</div>
      </div>
    </header>
  );
}