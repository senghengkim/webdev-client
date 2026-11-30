"use client";

import { create } from "zustand";

// Express owns the module data now; this store is only a client cache of what the server returned.
export type Lesson = {
    _id: string;
    name: string;
    description: string;
    module: string;
};

export type CourseModule = {
    _id: string;
    name: string;
    description: string;
    course: string;
    lessons?: Lesson[];
    editing?: boolean;
};

type ModulesStore = {
    modules: CourseModule[];
    setModules: (modules: CourseModule[]) => void;
    addModule: (module: CourseModule) => void;
    deleteModule: (moduleId: string) => void;
    updateModule: (module: CourseModule) => void;
    editModule: (moduleId: string) => void;
};

export const useModulesStore = create<ModulesStore>((set) => ({
    modules: [],
    setModules: (modules) => set({ modules }),
    addModule: (module) =>
        set((state) => ({
            modules: [...state.modules, module],
        })),
    deleteModule: (moduleId) =>
        set((state) => ({
            modules: state.modules.filter((module) => module._id !== moduleId),
        })),
    updateModule: (module) =>
        set((state) => ({
            modules: state.modules.map((current) =>
                current._id === module._id ? module : current,
            ),
        })),
    editModule: (moduleId) =>
        set((state) => ({
            modules: state.modules.map((module) =>
                module._id === moduleId ? { ...module, editing: true } : module,
            ),
        })),
}));
