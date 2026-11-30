import "../lab2/tailwind/utilities.css";
import Environment from "./Environment";
import HttpClient from "./HttpClient";
import WorkingWithRemoteObjectsAsynchronously from "./WorkingWithRemoteObjectsAsync";
import WorkingWithRemoteArraysAsynchronously from "./WorkingWithRemoteArraysAsync";
import HelloRoute from "./HelloRoute";
import CalculatorNextWebApiClient from "./Calculator";
import PathParameters from "./PathParameters";
import QueryParameters from "./QueryParameters";
import WorkingWithRemoteObjects from "./WorkingWithRemoteObjects";
import WorkingWithRemoteArrays from "./WorkingWithRemoteArrays";

export default function Lab5() {
    return (
        <div id="wd-lab5">
            <h2>Lab 5</h2>
            <Environment />
            <hr />
            <HttpClient />
            <WorkingWithRemoteObjectsAsynchronously />
            <WorkingWithRemoteArraysAsynchronously />
            <PathParameters />
            <QueryParameters />
            <WorkingWithRemoteObjects />
            <WorkingWithRemoteArrays />
            <HelloRoute />
            <CalculatorNextWebApiClient />
        </div>
    );
}
