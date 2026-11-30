"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import Module from "./Module";
import Lesson from "./Lesson";
import ModulesControls from "./ModulesControls";
import { useModulesStore, type CourseModule } from "../../../store/modulesStore";
import * as client from "../../client";

export default function Modules() {
    const { cid } = useParams();
    const courseId = typeof cid === "string" ? cid : "";
    const modules = useModulesStore((state) => state.modules);
    const setModules = useModulesStore((state) => state.setModules);
    const addModule = useModulesStore((state) => state.addModule);
    const updateModule = useModulesStore((state) => state.updateModule);
    const deleteModule = useModulesStore((state) => state.deleteModule);

    // The server already filters by course, so the cache holds only this course's modules.
    useEffect(() => {
        const load = async () => {
            try {
                setModules(await client.findModulesForCourse(courseId));
            } catch {
                setModules([]);
            }
        };
        load();
    }, [courseId, setModules]);

    const onCreateModuleForCourse = async (moduleName: string) => {
        const created = await client.createModuleForCourse(courseId, {
            name: moduleName,
            description: "",
            lessons: [],
        });
        addModule(created);
    };
    const onRemoveModule = async (moduleId: string) => {
        await client.deleteModule(moduleId);
        deleteModule(moduleId);
    };
    const onUpdateModule = async (module: CourseModule) => {
        const saved = await client.updateModule(module);
        updateModule(saved);
    };

    return (
        <div>
            <ModulesControls onAddModule={onCreateModuleForCourse} />
            <ul id="wd-modules" className="m-0 list-none p-0">
                {modules.map((module) => (
                    <Module
                        key={module._id}
                        module={module}
                        onUpdateModule={onUpdateModule}
                        onRemoveModule={onRemoveModule}
                    >
                        {module.lessons?.map((lesson) => (
                            <Lesson key={lesson._id} title={lesson.name} />
                        ))}
                    </Module>
                ))}
            </ul>
        </div>
    );
}
