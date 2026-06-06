from flask import Blueprint, request, jsonify
from datetime import datetime
from db import mongo

expense_routes = Blueprint("expense_routes", __name__)


@expense_routes.route("/add-expense", methods=["POST"])
def add_expense():
    try:
        data = request.get_json()
        print("Received data:", data)
        # Validate required fields
        required_fields = ["userID", "amount", "type", "place", "date"]
        for field in required_fields:
            if field not in data or not data[field]:
                return jsonify({"error": f"'{field}' is required"}), 400

        user_id = data["userID"]

        new_expense = {
            "amount": data["amount"],
            "type": data["type"],
            "customType": data.get("customType", ""),
            "specification": data.get("specification", ""),
            "place": data["place"],
            "date": data["date"],
            "timestamp": datetime.utcnow(),
        }

        # Check if user already has an entry in the table
        existing_user = mongo.db.user_expenses.find_one({"userID": user_id})

        if existing_user:
            # Update existing document by appending to 'expenses' array
            mongo.db.user_expenses.update_one(
                {"userID": user_id}, {"$push": {"expenses": new_expense}}
            )
        else:
            # Create new document for this user
            mongo.db.user_expenses.insert_one({"userID": user_id, "expenses": [new_expense]})

        return jsonify({"message": "Expense added successfully!"}), 200
    except Exception as e:
        print("Error adding expense:", e)
        return jsonify({"error": str(e)}), 500


@expense_routes.route("/expenses", methods=["GET"])
def get_expenses():
    try:
        # Get all documents in the collection
        all_users = mongo.db.user_expenses.find()
        all_expenses = []
        for user_doc in all_users:
            if "expenses" in user_doc:
                all_expenses.extend(user_doc["expenses"])
        # Return the flat list of all expenses
        return jsonify(all_expenses), 200
    except Exception as e:
        print("Error fetching expenses:", e)
        return jsonify({"error": str(e)}), 500
