import { FaCheckCircle, FaPencilAlt, FaTrash } from "react-icons/fa";
import { BsPlus } from "react-icons/bs";
import { IoEllipsisVertical } from "react-icons/io5";
import { useModulesStore } from "../../../store/modulesStore";
import FacultyOnly from "../../../account/FacultyOnly";

export default function ModuleControlButtons({
    moduleId,
    deleteModule,
}: {
    moduleId: string;
    deleteModule: (moduleId: string) => void;
}) {
    const editModule = useModulesStore((state) => state.editModule);

    return (
        <div className="flex items-center gap-2">
            {/* Students only see the green "published" check; editing is for faculty. */}
            <FacultyOnly>
                <FaPencilAlt
                    className="cursor-pointer text-blue-600"
                    onClick={() => editModule(moduleId)}
                    title="Edit module"
                />
                <FaTrash
                    className="cursor-pointer text-red-600"
                    onClick={() => deleteModule(moduleId)}
                    title="Delete module"
                />
            </FacultyOnly>
            <FaCheckCircle className="text-green-600" />
            <FacultyOnly>
                <BsPlus className="text-3xl" />
                <IoEllipsisVertical className="text-xl" />
            </FacultyOnly>
        </div>
    );
}
