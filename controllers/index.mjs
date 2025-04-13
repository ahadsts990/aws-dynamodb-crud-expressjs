import { ddb } from "../db.mjs"
import { v4 as uuidv4 } from "uuid"
import {
  PutCommand,
  GetCommand,
  ScanCommand,
  UpdateCommand,
  DeleteCommand,
} from "@aws-sdk/lib-dynamodb"

const TABLE_NAME = "Todos"

export const create = async (req, res) => {
  try {
    const { title, description } = req.body
    const newItem = {
      id: uuidv4(),
      title,
      description,
      isCompleted: false,
      createdAt: new Date().toISOString(),
    }

    await ddb.send(new PutCommand({
      TableName: TABLE_NAME,
      Item: newItem
    }))

    res.status(201).send(newItem)
  } catch (error) {
    console.error(error)
    res.status(500).send({ message: "server error" })
  }
}

export const readAll = async (req, res) => {
  try {
    const { isCompleted } = req.query

    let params = { TableName: TABLE_NAME }

    if (isCompleted !== undefined) {
      params.FilterExpression = "#isCompleted = :status"
      params.ExpressionAttributeNames = { "#isCompleted": "isCompleted" }
      params.ExpressionAttributeValues = { ":status": isCompleted === "true" }
    }

    const result = await ddb.send(new ScanCommand(params))

    res.send(result.Items)
  } catch (error) {
    console.error(error)
    res.status(500).send({ message: "server error" })
  }
}

export const readSingle = async (req, res) => {
  try {
    const { id } = req.params

    const result = await ddb.send(new GetCommand({
      TableName: TABLE_NAME,
      Key: { id },
    }))

    if (!result.Item) {
      return res.status(404).send({ message: "Todo not found" })
    }

    res.send(result.Item)
  } catch (error) {
    console.error(error)
    res.status(500).send({ message: "server error" })
  }
}

export const update = async (req, res) => {
  try {
    const { id } = req.params
    const { title, description, isCompleted } = req.body

    const updateFields = []
    const attrValues = {}
    const attrNames = {}

    if (title !== undefined) {
      updateFields.push("#title = :title")
      attrNames["#title"] = "title"
      attrValues[":title"] = title
    }

    if (description !== undefined) {
      updateFields.push("#description = :description")
      attrNames["#description"] = "description"
      attrValues[":description"] = description
    }

    if (isCompleted !== undefined) {
      updateFields.push("#isCompleted = :isCompleted")
      attrNames["#isCompleted"] = "isCompleted"
      attrValues[":isCompleted"] = isCompleted
    }

    if (updateFields.length === 0) {
      return res.status(400).send({ message: "No fields to update" })
    }

    const result = await ddb.send(new UpdateCommand({
      TableName: TABLE_NAME,
      Key: { id },
      UpdateExpression: `SET ${updateFields.join(", ")}`,
      ExpressionAttributeNames: attrNames,
      ExpressionAttributeValues: attrValues,
      ReturnValues: "ALL_NEW",
    }))

    res.send(result.Attributes)
  } catch (error) {
    console.error(error)
    res.status(500).send({ message: "server error" })
  }
}

export const _delete = async (req, res) => {
  try {
    const { id } = req.params

    await ddb.send(new DeleteCommand({
      TableName: TABLE_NAME,
      Key: { id },
    }))

    res.send({ message: "Deleted successfully" })
  } catch (error) {
    console.error(error)
    res.status(500).send({ message: "server error" })
  }
}
