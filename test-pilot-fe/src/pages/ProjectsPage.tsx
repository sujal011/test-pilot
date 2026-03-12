import { useNavigate } from "react-router-dom";
import type { Project } from "../types";
import { ProjectsList } from "../components/projects/ProjectsList";

export function ProjectsPage() {
  const navigate = useNavigate();

  return (
    <ProjectsList
      onSelect={(project: Project) => {
        navigate(`/projects/${project.id}`);
      }}
    />
  );
}

