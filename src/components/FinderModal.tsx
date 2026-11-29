import { useState } from 'react';
import Box from '@mui/material/Box';
import Modal from '@mui/material/Modal';
import { projects, type Project } from '../projects';
import './FinderModal.css';

const assetUrl = (path: string) => `${import.meta.env.BASE_URL}${path}`;

const ProjectDetails = ({ project }: { project: Project }) => (
  <article className="project-details">
    <header className="project-details-header">
      <img src={assetUrl(project.icon)} alt="" width={88} height={88} />
      <div>
        <h3>{project.title}</h3>
        <p>{project.summary}</p>
        {project.links?.length ? (
          <div className="project-links">
            {project.links.map((link) => (
              <a key={link.href} href={link.href} target="_blank" rel="noreferrer">{link.label}</a>
            ))}
          </div>
        ) : null}
      </div>
    </header>

    <section>
      <h4>Built with</h4>
      <ul className="project-tech">
        {project.tech.map((item) => <li key={item}>{item}</li>)}
      </ul>
    </section>

    <section>
      <h4>How it works</h4>
      <ul className="project-highlights">
        {project.highlights.map((item) => <li key={item}>{item}</li>)}
      </ul>
    </section>

    <section>
      <h4>Files</h4>
      <ul className="project-files">
        {project.files.map((file) => (
          <li key={file.name}>
            <code>{file.name}</code>
            <span>{file.description}</span>
          </li>
        ))}
      </ul>
    </section>
  </article>
);

type FinderModalProps = {
  open: boolean;
  folderName: string;
  onClose: () => void;
};

const FinderModal = ({ open, folderName, onClose }: FinderModalProps) => {
  const [expanded, setExpanded] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [openProject, setOpenProject] = useState<Project | null>(null);
  const [lastProject, setLastProject] = useState<Project | null>(null);

  const items = folderName === 'Projects' ? projects : [];

  const closeAndReset = () => {
    setExpanded(false);
    setSelected(null);
    setOpenProject(null);
    setLastProject(null);
    onClose();
  };

  const showProject = (project: Project) => {
    setSelected(project.name);
    setOpenProject(project);
    setLastProject(project);
  };

  return (
    <Modal
      open={open}
      onClose={closeAndReset}
      aria-labelledby="finder-modal-title"
      aria-describedby="finder-modal-content"
    >
      <Box className={`finder-window${expanded ? ' finder-window--expanded' : ''}`}>
        <div className="finder-titlebar">
          <div className="finder-window-controls" aria-label="Window controls">
            <button className="finder-control finder-control--close" type="button" aria-label="Close window" onClick={closeAndReset} />
            <button className="finder-control finder-control--minimize" type="button" aria-label="Minimize window" onClick={closeAndReset} />
            <button
              className="finder-control finder-control--expand"
              type="button"
              aria-label={expanded ? 'Restore window' : 'Expand window'}
              aria-pressed={expanded}
              onClick={() => setExpanded((value) => !value)}
            />
          </div>
          <h2 id="finder-modal-title">{openProject?.name ?? folderName}</h2>
          <div className="finder-titlebar-spacer" />
        </div>

        <div className="finder-toolbar">
          <div className="finder-navigation-buttons">
            <button type="button" aria-label="Back" title="Back" disabled={!openProject} onClick={() => setOpenProject(null)}>‹</button>
            <button
              type="button"
              aria-label="Forward"
              title="Forward"
              disabled={openProject !== null || lastProject === null}
              onClick={() => lastProject && showProject(lastProject)}
            >
              ›
            </button>
          </div>
          <div className="finder-view-buttons" aria-label="View options">
            <button type="button" className="is-selected" aria-label="Icon view" title="Icon view">▦</button>
            <button type="button" aria-label="List view" title="List view">☷</button>
            <button type="button" aria-label="Column view" title="Column view">▥</button>
            <button type="button" aria-label="Gallery view" title="Gallery view">▤</button>
          </div>
          <button className="finder-toolbar-menu" type="button" aria-label="More options" title="More options">☷⌄</button>
          <div className="finder-toolbar-actions">
            <button type="button" aria-label="Share" title="Share">↥</button>
            <button type="button" aria-label="Tags" title="Tags">◇</button>
            <button type="button" aria-label="More actions" title="More actions">•••</button>
          </div>
          <button className="finder-search" type="button" aria-label="Search" title="Search">⌕</button>
        </div>

        <div className="finder-content" id="finder-modal-content">
          <aside className="finder-sidebar" aria-label="Finder sidebar">
            <button type="button"><span>◷</span>Recents</button>
            <button type="button"><span>▱</span>Shared</button>
            <h3>Favorites</h3>
            <button type="button"><span>✣</span>Applications</button>
            <button type="button" className="finder-sidebar-selected"><span>▱</span>{folderName}</button>
            <button type="button"><span>▯</span>Documents</button>
            <button type="button"><span>↓</span>Downloads</button>
            <button type="button"><span>⚒</span>Developer</button>
            <h3>Locations</h3>
            <button type="button"><span>☁</span>iCloud Drive</button>
            <button type="button"><span>⌂</span>me</button>
            <button type="button"><span>▤</span>Macintosh HD</button>
            <button type="button"><span>◉</span>AirDrop</button>
            <button type="button"><span>♜</span>Trash</button>
            <h3>Tags</h3>
            <button type="button"><span className="finder-tag-dot finder-tag-dot--red" />Red</button>
            <button type="button"><span className="finder-tag-dot finder-tag-dot--orange" />Orange</button>
            <button type="button"><span className="finder-tag-dot finder-tag-dot--yellow" />Yellow</button>
          </aside>

          <section className="finder-file-area" aria-label={`${openProject?.name ?? folderName} contents`}>
            {openProject ? (
              <ProjectDetails project={openProject} />
            ) : (
              <div className="finder-item-grid" onClick={() => setSelected(null)}>
                {items.map((project) => (
                  <button
                    type="button"
                    key={project.name}
                    className={`finder-item${selected === project.name ? ' is-selected' : ''}`}
                    aria-label={`Open ${project.title}`}
                    onClick={(event) => {
                      event.stopPropagation();
                      setSelected(project.name);
                    }}
                    onDoubleClick={() => showProject(project)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault();
                        showProject(project);
                      }
                    }}
                  >
                    <img src={assetUrl(project.icon)} alt="" width={72} height={72} />
                    <span>{project.name}</span>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>
      </Box>
    </Modal>
  );
};

export default FinderModal;