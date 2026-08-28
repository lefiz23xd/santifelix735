from flask import Flask, render_template, request, redirect, url_for
import mysql.connector

app = Flask(__name__)

# Configuración de la conexión a MySQL
def conectar_db():
    return mysql.connector.connect(
        host="localhost",
        user="root",          # Tu usuario de MySQL
        password="12345",      # Tu contraseña
        database="organizador_tutorias"
    )

@app.route('/')
def inicio():
    return render_template('index.html')


@app.route('/estudiantes')
def listar_estudiantes():
    db = conectar_db()
    cursor = db.cursor(dictionary=True)
    cursor.execute("SELECT * FROM estudiantes")
    estudiantes = cursor.fetchall()
    cursor.close()
    db.close()
    return render_template('estudiantes.html', estudiantes=estudiantes)

@app.route('/estudiantes/crear', methods=['POST'])
def crear_estudiante():
    nombre = request.form['nombre']
    apellido = request.form['apellido']
    curso = request.form['curso']
    email = request.form['email']

    db = conectar_db()
    cursor = db.cursor()
    sql = "INSERT INTO estudiantes (nombre, apellido, curso, email) VALUES (%s, %s, %s, %s)"
    cursor.execute(sql, (nombre, apellido, curso, email))
    db.commit()
    cursor.close()
    db.close()
    return redirect(url_for('listar_estudiantes'))


@app.route('/docentes')
def listar_profesores():
    db = conectar_db()
    cursor = db.cursor(dictionary=True)
    cursor.execute("SELECT * FROM profesores")
    profesores = cursor.fetchall()
    cursor.close()
    db.close()
    return render_template('profesores.html', profesores=profesores)

@app.route('/profesores/crear', methods=['POST'])
def crear_profesor():
    nombre = request.form['nombre']
    apellido = request.form['apellido']
    materia = request.form['materia']
    telefono = request.form['telefono']

    db = conectar_db()
    cursor = db.cursor()
    sql = "INSERT INTO profesores (nombre, apellido, materia, telefono) VALUES (%s, %s, %s, %s)"
    cursor.execute(sql, (nombre, apellido, materia, telefono))
    db.commit()
    cursor.close()
    db.close()
    return redirect(url_for('listar_profesores'))

# HORARIOS
@app.route('/horarios')
def listar_horarios():
    db = conectar_db()
    cursor = db.cursor(dictionary=True)
    cursor.execute("SELECT * FROM horarios")
    horarios = cursor.fetchall()
    cursor.close()
    db.close()
    return render_template('horarios.html', horarios=horarios)

@app.route('/horarios/crear', methods=['POST'])
def crear_horario():
    materia = request.form['materia']
    dia = request.form['dia']
    hora = request.form['hora']
    aula = request.form['aula']

    db = conectar_db()
    cursor = db.cursor()
    sql = "INSERT INTO horarios (materia, dia, hora, aula) VALUES (%s, %s, %s, %s)"
    cursor.execute(sql, (materia, dia, hora, aula))
    db.commit()
    cursor.close()
    db.close()
    return redirect(url_for('listar_horarios'))

# SOLICITAR TUTORÍAS
@app.route('/tutorias')
def listar_tutorias():
    db = conectar_db()
    cursor = db.cursor(dictionary=True)
    cursor.execute("SELECT * FROM solicitar_tutorias")
    tutorias = cursor.fetchall()
    cursor.close()
    db.close()
    return render_template('index.html', tutorias=tutorias)

@app.route('/tutorias/crear', methods=['POST'])
def crear_tutoria():
    nombre_estudiante = request.form['nombre_estudiante']
    materia = request.form['materia']
    fecha = request.form['fecha']

    db = conectar_db()
    cursor = db.cursor()
    sql = "INSERT INTO solicitar_tutorias (nombre_estudiante, materia, fecha) VALUES (%s, %s, %s)"
    cursor.execute(sql, (nombre_estudiante, materia, fecha))
    db.commit()
    cursor.close()
    db.close()
    return redirect(url_for('listar_tutorias'))

@app.route('/primer_año')
def primer_año():
    return render_template('primeraño.html')

@app.route('/segundo_año')
def segundo_año():
    return render_template('segundoaño.html')

@app.route('/tercer_año')
def tercer_año():
    return render_template('terceraño.html')

@app.route('/cuarto_año')
def cuarto_año():
    return render_template('cuartoaño.html')

@app.route('/contacto')
def contacto():
    return render_template('contacto.html')


if __name__ == '__main__':
    app.run(debug=True)

