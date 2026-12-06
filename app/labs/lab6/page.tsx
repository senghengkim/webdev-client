import "../lab2/tailwind/utilities.css";
import Connection from "./Connection";
import Todos from "./Todos";
import Users from "./Users";

// Lab 6 (§6.2): the three MongoDB exercises — connection status, todos CRUD, and users queries.
export default function Lab6() {
    return (
        <div id="wd-lab6">
            <h2>Lab 6</h2>
            <Connection />
            <Todos />
            <Users />
        </div>
    );
}
