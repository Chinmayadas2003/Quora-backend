const { Question } = require('../models/index');
const { Answer } = require('../models/index');
const NotFound = require('../errors/notfound.error');
const BadRequest = require('../errors/badrequest');
const { parseQuestionPagination } = require('../utils/question-pagination');
const logger = require("../config/loger.config"); // Use require for CommonJS modules

class QuestionRepository {
    async createQuestion(questionData) {
        try {
            const question = await Question.create({
                id:questionData.id,
                title: questionData.title,
                body: questionData.body,
                topics: questionData.topics,
                user_id: questionData.user_id,
            });
            logger.info(`Question created with ID: ${question._id}`);
            return question;
        } catch (error) {
            logger.error('Error creating Question: ', error);
            throw error;
        }
    }
    
    async searchQuestion(searchData) {
        try {
            const allowedFields = ['title', 'body', 'topics'];
            const filters = allowedFields
                .filter((field) => typeof searchData[field] === 'string' && searchData[field].trim())
                .map((field) => {
                    const value = searchData[field].trim();
                    if (value.length > 100) {
                        throw new BadRequest(field, 'Search values must be 100 characters or fewer');
                    }

                    const escapedValue = value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                    return { [field]: { $regex: escapedValue, $options: 'i' } };
                });

            if (filters.length === 0) {
                throw new BadRequest('search', 'Provide a title, body, or topics search value');
            }

            const questions = await Question.find({ $or: filters }).limit(50);
            if (!questions.length) {
                throw new NotFound('Question', 'search criteria');
            }

            logger.info(`Retrieved ${questions.length} questions matching search criteria`);
            return questions;
        } catch (error) {
            logger.error('Error retrieving questions for search criteria', error);
            throw error;
        }
    }
    
    async getAllQuestions(query = {}) {
        try {
            const pagination = parseQuestionPagination(query);
            if (pagination.error) {
                throw new BadRequest('pagination', pagination.error);
            }

            const skip = (pagination.page - 1) * pagination.limit;
            const questions = await Question.find({})
                .sort({ created_at: -1, _id: -1 })
                .skip(skip)
                .limit(pagination.limit);
            logger.info(`Retrieved ${questions.length} questions (page ${pagination.page}, limit ${pagination.limit})`);
            return questions;
        } catch (error) {
            logger.error('Error retrieving questions: ', error);
            throw error;
        }
    }

    async updateQuestion(id, updatedData) {
        try {
            const updatedQuestion = await Question.findByIdAndUpdate(id, { $set: updatedData }, {
                new: true,
                runValidators: true
            });
            if (!updatedQuestion) {
                logger.warn(`Question with ID: ${id} not found for update`);
                throw new NotFound('Question', id);
            }
            logger.info(`Question with ID: ${id} updated`);
            return updatedQuestion;
        } catch (error) {
            logger.error(`Error updating question with ID: ${id}: `, error);
            throw error;
        }
    }

    async deleteQuestion(id) {
        try {
            const deleteQuestion = await Question.findByIdAndDelete(id);
            if (!deleteQuestion) {
                logger.warn(`Question with ID: ${id} not found for deletion`);
                throw new NotFound('Question', id);
            }
            logger.info(`Question with ID: ${id} deleted`);
            return deleteQuestion;
        } catch (error) {
            logger.error(`Error deleting question with ID: ${id}: `, error);
            throw error;
        }
    }

    async addAnswer(id, answerData) {
        try {
            const question = await Question.findById(id);
            if (!question) {
                logger.warn(`Question with ID: ${id} not found for adding answer`);
                throw new NotFound('Question', id);
            }
            console.log(question);
            console.log(answerData);
            const answer = await Answer.create({
                id:answerData.id,
                question_id: id,
                text: answerData.text,
                user_id: answerData.user_id,
                createdAt: new Date(),
                updatedAt: new Date()
            });
            logger.info(`Answer created with ID: ${answer._id}`);
            return answer;
        } catch (error) {
            logger.error(`Error creating answer:`, error);
            throw error;
        }
    }

};

module.exports = QuestionRepository; // Use module.exports for CommonJS

