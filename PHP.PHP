<?php
// database_config.php
class Database {
    private $host = "localhost";
    private $db_name = "uniflow_db";
    private $username = "uniflow_app";
    private $password = "SecurePassword123!";
    public $conn;

    public function getConnection() {
        $this->conn = null;
        try {
            $this->conn = new PDO(
                "mysql:host=" . $this->host . ";dbname=" . $this->db_name,
                $this->username,
                $this->password
            );
            $this->conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            $this->conn->exec("set names utf8");
        } catch(PDOException $exception) {
            echo "Connection error: " . $exception->getMessage();
        }
        return $this->conn;
    }
}

// Example: Get student timetable
function getStudentTimetable($student_id, $semester, $academic_year) {
    $database = new Database();
    $db = $database->getConnection();
    
    $query = "SELECT td.* FROM timetable_details td
              JOIN enrollments e ON td.course_code = e.course_id
              WHERE e.student_id = :student_id
              AND td.semester = :semester
              AND td.academic_year = :academic_year
              ORDER BY FIELD(td.day_of_week, 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'),
                       td.start_time";
    
    $stmt = $db->prepare($query);
    $stmt->bindParam(':student_id', $student_id);
    $stmt->bindParam(':semester', $semester);
    $stmt->bindParam(':academic_year', $academic_year);
    $stmt->execute();
    
    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}

// Example: Submit a request with keywords
function submitRequest($student_id, $title, $description, $type, $keywords) {
    $database = new Database();
    $db = $database->getConnection();
    
    try {
        $db->beginTransaction();
        
        // Insert request
        $query = "INSERT INTO requests (student_id, title, description, request_type, created_at)
                  VALUES (:student_id, :title, :description, :type, NOW())";
        $stmt = $db->prepare($query);
        $stmt->execute([
            ':student_id' => $student_id,
            ':title' => $title,
            ':description' => $description,
            ':type' => $type
        ]);
        
        $request_id = $db->lastInsertId();
        
        // Link keywords
        foreach ($keywords as $keyword_id) {
            $query = "INSERT INTO request_keyword_mapping (request_id, keyword_id)
                      VALUES (:request_id, :keyword_id)";
            $stmt = $db->prepare($query);
            $stmt->execute([
                ':request_id' => $request_id,
                ':keyword_id' => $keyword_id
            ]);
        }
        
        $db->commit();
        return $request_id;
        
    } catch (Exception $e) {
        $db->rollBack();
        throw $e;
    }
}
?>