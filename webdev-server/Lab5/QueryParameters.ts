import type { Express, Request, Response } from "express";
type CalculatorQuery = { a: string; b: string; operation: string };
export default function QueryParameters(app: Express) {
    const calculator = (
        req: Request<{}, any, any, CalculatorQuery>,
        res: Response
    ) => {
        const { a, b, operation } = req.query;
        let result: number | string = 0;
        switch (operation) {
            case "add":
                result = parseInt(a) + parseInt(b);
                break;
            case "subtract":
                result = parseInt(a) - parseInt(b);
                break;
            case "multiply":
                result = parseInt(a) * parseInt(b);
                break;
            case "divide":
                result = parseInt(a) / parseInt(b);
                break;
            default:
                result = "Invalid operation";
        }
        res.send(result.toString());
    };
    app.get("/lab5/calculator", calculator);
}
