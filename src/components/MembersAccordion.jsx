import { useNavigate } from "react-router-dom";
import { normalizeImageSrc } from '../utils/imageSrc';
import './MembersAccordion.css';

const MembersAccordion = ({ members }) => {
  const navigate = useNavigate();

  return (
    <div className="members-accordion">
      <div className="members-grid">
        {members.map((m) => (
          <div key={m.id} className="member-card">
            <div 
              className="member-avatar"
              onClick={() => navigate(`/members/${m.id}`)}
            >
              <img
                src={normalizeImageSrc(m.avatar) || '/images/avatars/default.png'}
                alt={m.full_name}
              />
            </div>
            <div className="member-info">
              <div className="member-name" onClick={() => navigate(`/members/${m.id}`)}>
                {m.full_name}
              </div>
              <div className="member-role">{m.role === 'leader' ? 'Руководитель' : 'Участник'}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MembersAccordion;
