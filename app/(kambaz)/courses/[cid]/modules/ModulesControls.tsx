import ModuleEditor from "./ModuleEditor";
import FacultyOnly from "../../../account/FacultyOnly";

export default function ModulesControls({
    onAddModule,
}: {
    onAddModule: (moduleName: string) => Promise<void> | void;
}) {
    return (
        <div id="wd-modules-controls" className="mb-3 flex flex-wrap items-center gap-2">
            <button
                type="button"
                className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm"
            >
                Collapse All
            </button>
            <button
                type="button"
                className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm"
            >
                View Progress
            </button>
            {/* Collapse All / View Progress are for everyone; publishing and adding modules are faculty-only. */}
            <FacultyOnly>
                <select
                    defaultValue="publish-all"
                    className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm"
                >
                    <option value="publish-all">Publish All</option>
                    <option value="unpublish-all">Unpublish All</option>
                </select>
                <ModuleEditor onAddModule={onAddModule} />
            </FacultyOnly>
        </div>
    );
}
